package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.game.ChatLeaderboardService
import com.anry88.purrrfolio.game.CraftOutcome
import com.anry88.purrrfolio.game.CraftService
import com.anry88.purrrfolio.game.FreeCardAttempt
import com.anry88.purrrfolio.game.FreeCardClaimTransactionService
import com.anry88.purrrfolio.game.ListingOutcome
import com.anry88.purrrfolio.game.MarketService
import com.anry88.purrrfolio.game.PackOpeningAttempt
import com.anry88.purrrfolio.game.PackOpeningTransactionService
import com.anry88.purrrfolio.game.RandomTradeOutcome
import com.anry88.purrrfolio.game.RandomTradeService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.repository.MarketRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.telegram.TelegramClient
import com.fasterxml.jackson.databind.ObjectMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionSynchronization
import org.springframework.transaction.support.TransactionSynchronizationManager
import java.time.OffsetDateTime
import java.util.UUID

/**
 * Mutation side of the Mini App.
 *
 * Every call goes through the same transactional game services as the bot and is
 * wrapped in a per-player operation receipt keyed by the client's operation id.
 * The client never supplies a player id, a chat id or an update id.
 */
@Service
class MiniAppGameService(
    private val catalog: CardCatalog,
    private val users: UserRepository,
    private val userCards: UserCardRepository,
    private val query: MiniAppQueryService,
    private val operations: MiniAppOperationExecutor,
    private val packTransactions: PackOpeningTransactionService,
    private val freeCards: FreeCardClaimTransactionService,
    private val craftService: CraftService,
    private val randomTradeService: RandomTradeService,
    private val marketService: MarketService,
    private val marketRepository: MarketRepository,
    private val marketNotifications: MarketNotificationService,
    private val telegramClient: TelegramClient,
    private val objectMapper: ObjectMapper,
) {
    /**
     * Pack opening owns its receipt inside the opening transaction, so the operation
     * id is stored together with the debit and the drawn cards. Wrapping it in the
     * generic executor as well would write two different receipts for one id.
     */
    fun openPack(user: User, operationId: String, chatId: Long? = null): PackOpenDto =
        when (val attempt = packTransactions.openForMiniApp(
            user.id,
            operationId,
            query.currentDate(),
            fromGroupChat = verifiedGroupContext(user, chatId),
        )) {
            PackOpeningAttempt.NoPacks -> PackOpenDto(status = "no_packs")
            is PackOpeningAttempt.Opened -> packDto(user, attempt)
        }

    /** Same rule as [openPack]: the free-card receipt is written with the claim. */
    fun claimFreeCard(user: User, operationId: String, chatId: Long? = null): FreeCardResultDto =
        when (val attempt = freeCards.claimForMiniApp(
            user.id,
            OffsetDateTime.now(),
            operationId,
            fromGroupChat = verifiedGroupContext(user, chatId),
        )) {
            is FreeCardAttempt.Wait -> FreeCardResultDto(
                status = "wait",
                nextAvailableAt = attempt.lastClaimedAt
                    ?.plusHours(query.config().freeCardIntervalHours.toLong()),
            )
            is FreeCardAttempt.Claimed -> freeCardDto(user, attempt)
        }

    fun craft(user: User, operationId: String, cardId: String): CraftResultDto {
        val json = operations.executeOnce(user.id, operationId, CRAFT_OPERATION) {
            when (val outcome = craftService.melt(user.id, cardId)) {
                CraftOutcome.UnknownCard -> null
                CraftOutcome.NoDuplicate -> null
                is CraftOutcome.Melted -> objectMapper.writeValueAsString(
                    CraftResultDto(
                        status = "melted",
                        cardId = outcome.card.id,
                        gained = outcome.gained,
                        craftPoints = outcome.craftPoints,
                        packsBuilt = outcome.packsBuilt,
                        availablePacks = outcome.availablePacks,
                        duplicates = query.duplicates(user),
                    ),
                )
            }
        }
        return json?.let { objectMapper.readValue(it, CraftResultDto::class.java) }
            ?: CraftResultDto(status = "no_duplicate", duplicates = query.duplicates(user))
    }

    fun offerTrade(user: User, operationId: String, cardId: String): TradeResultDto {
        val json = operations.executeOnce(user.id, operationId, TRADE_OFFER_OPERATION) {
            when (val outcome = randomTradeService.offer(user.id, cardId)) {
                RandomTradeOutcome.UnknownCard -> null
                RandomTradeOutcome.NoDuplicate -> null
                is RandomTradeOutcome.Waiting -> objectMapper.writeValueAsString(
                    TradeResultDto(
                        status = "waiting",
                        offeredCard = cardFor(user, outcome.card.id),
                        tradeId = outcome.tradeId,
                        waiting = query.tradeState(user).waiting,
                    ),
                )
                is RandomTradeOutcome.Matched -> objectMapper.writeValueAsString(
                    TradeResultDto(
                        status = "matched",
                        offeredCard = cardFor(user, outcome.offeredCard.id),
                        receivedCard = cardFor(user, outcome.receivedCard.id),
                        waiting = query.tradeState(user).waiting,
                    ),
                )
            }
        }
        return json?.let { objectMapper.readValue(it, TradeResultDto::class.java) }
            ?: TradeResultDto(status = "no_duplicate", waiting = query.tradeState(user).waiting)
    }

    fun returnTrade(user: User, tradeId: Long): TradeResultDto {
        val card = randomTradeService.returnToOwner(user.id, tradeId)
            ?: return TradeResultDto(status = "not_found", waiting = query.tradeState(user).waiting)
        return TradeResultDto(
            status = "returned",
            offeredCard = cardFor(user, card.id),
            waiting = query.tradeState(user).waiting,
        )
    }

    fun listCard(user: User, operationId: String, cardId: String): MarketActionResultDto {
        val json = operations.executeOnce(user.id, operationId, MARKET_LIST_OPERATION) {
            when (val outcome = marketService.list(user.id, cardId)) {
                ListingOutcome.UnknownCard -> null
                ListingOutcome.NoDuplicate -> null
                is ListingOutcome.Listed -> objectMapper.writeValueAsString(
                    MarketActionResultDto(status = "listed", listingId = outcome.listing.id.toString()),
                )
            }
        }
        return json?.let { objectMapper.readValue(it, MarketActionResultDto::class.java) }
            ?: MarketActionResultDto(status = "no_duplicate")
    }

    fun returnListing(user: User, listingId: UUID): MarketActionResultDto =
        if (marketService.returnListing(user.id, listingId)) {
            MarketActionResultDto(status = "returned", listingId = listingId.toString())
        } else {
            MarketActionResultDto(status = "not_found", listingId = listingId.toString())
        }

    fun createOffer(user: User, operationId: String, targetId: UUID, offeredId: UUID): MarketActionResultDto {
        val json = operations.executeOnce(user.id, operationId, MARKET_OFFER_OPERATION) {
            val offer = marketService.createOffer(user.id, targetId, offeredId) ?: return@executeOnce null
            val target = marketRepository.findListingById(targetId)
            val offered = marketRepository.findListingById(offeredId)
            val owner = target?.let { users.findById(it.sellerId) }
            if (target != null && offered != null && owner != null) {
                afterCommit {
                    marketNotifications.offerReceived(owner, offer.id, target.cardId, offered.cardId)
                }
            }
            objectMapper.writeValueAsString(MarketActionResultDto(status = "pending", offerId = offer.id.toString()))
        }
        return json?.let { objectMapper.readValue(it, MarketActionResultDto::class.java) }
            ?: MarketActionResultDto(status = "rejected")
    }

    fun acceptOffer(user: User, offerId: UUID): MarketActionResultDto {
        val settlement = marketService.acceptOffer(offerId, user.id)
            ?: return MarketActionResultDto(status = "not_found", offerId = offerId.toString())
        marketNotifications.offerAccepted(settlement)
        return MarketActionResultDto(status = "accepted", offerId = offerId.toString())
    }

    fun rejectOffer(user: User, offerId: UUID): MarketActionResultDto {
        val rejection = marketService.rejectOffer(offerId, user.id)
            ?: return MarketActionResultDto(status = "not_found", offerId = offerId.toString())
        marketNotifications.offerRejected(rejection)
        return MarketActionResultDto(status = "rejected", offerId = offerId.toString())
    }

    /** Runs best-effort Telegram notifications only after the surrounding transaction commits. */
    private fun afterCommit(action: () -> Unit) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(object : TransactionSynchronization {
                override fun afterCommit() = action()
            })
        } else {
            action()
        }
    }

    private fun packDto(user: User, attempt: PackOpeningAttempt.Opened): PackOpenDto {
        val locale = query.locale(user)
        val quantities = query.quantities(user.id)
        return PackOpenDto(
            status = "opened",
            cards = attempt.cards.map { query.cardDto(it, quantities, locale) },
            newCardIds = attempt.newCardIds.toList(),
            completedCollections = attempt.completedCollections.map { query.collectionSummary(it, quantities, locale) },
            progress = attempt.affectedProgress.map {
                ProgressDto(it.themeId, it.ownedUnique, it.totalCards, it.completed)
            },
            remainingPacks = attempt.remainingPacks,
        )
    }

    private fun freeCardDto(user: User, attempt: FreeCardAttempt.Claimed): FreeCardResultDto {
        val locale = query.locale(user)
        val quantities = query.quantities(user.id)
        return FreeCardResultDto(
            status = "claimed",
            card = query.cardDto(attempt.card, quantities, locale),
            isNew = attempt.isNew,
            completedCollections = attempt.completedCollections.map { query.collectionSummary(it, quantities, locale) },
            claimedAt = attempt.claimedAt,
            nextAvailableAt = attempt.claimedAt.plusHours(query.config().freeCardIntervalHours.toLong()),
        )
    }

    private fun cardFor(user: User, cardId: String): CardDto? =
        runCatching { catalog.card(cardId) }.getOrNull()?.let { card ->
            query.cardDto(card, query.quantities(user.id), query.locale(user))
        }

    companion object {
        const val CRAFT_OPERATION = "craft"
        const val TRADE_OFFER_OPERATION = "trade_offer"
        const val MARKET_LIST_OPERATION = "market_list"
        const val MARKET_OFFER_OPERATION = "market_offer"
    }

    /**
     * A chat id from a launch link is only a hint. Group-only (Friends) drops need a
     * current membership confirmed by Telegram; anything else stays a private draw.
     */
    private fun verifiedGroupContext(user: User, chatId: Long?): Boolean {
        if (chatId == null || chatId >= 0) return false
        val telegramId = user.telegramUserId ?: return false
        val member = telegramClient.getChatMember(chatId, telegramId) ?: return false
        return ChatLeaderboardService.isCurrentMember(member, telegramId)
    }
}
