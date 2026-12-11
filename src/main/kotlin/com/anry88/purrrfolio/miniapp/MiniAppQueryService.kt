package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.catalog.ThemeDefinition
import com.anry88.purrrfolio.collection.CollectionCompletionRewardService
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.craft.CraftPolicy
import com.anry88.purrrfolio.game.CardShareLinkService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.i18n.nameFor
import com.anry88.purrrfolio.models.MarketListing
import com.anry88.purrrfolio.models.TradeOffer
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.pack.PackOpeningService
import com.anry88.purrrfolio.repository.CardAcquisitionRepository
import com.anry88.purrrfolio.repository.MarketRepository
import com.anry88.purrrfolio.repository.NotificationRepository
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.RandomTradeRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.trade.TradePolicy
import org.springframework.stereotype.Service
import java.time.OffsetDateTime
import java.time.ZoneId
import java.util.UUID

/**
 * Read side of the Mini App. All numbers come from the same catalog, inventory,
 * ledger and marketplace rows the bot uses; nothing is cached separately.
 */
@Service
class MiniAppQueryService(
    private val properties: PurrrfolioProperties,
    private val catalog: CardCatalog,
    private val packOpeningService: PackOpeningService,
    private val users: UserRepository,
    private val userCards: UserCardRepository,
    private val packs: PackLedgerRepository,
    private val notifications: NotificationRepository,
    private val market: MarketRepository,
    private val randomTrades: RandomTradeRepository,
    private val acquisitions: CardAcquisitionRepository,
    private val cardShareLinkService: CardShareLinkService,
    private val completionRewards: com.anry88.purrrfolio.repository.CollectionCompletionRewardRepository,
    private val payments: com.anry88.purrrfolio.repository.PaymentRepository,
    private val supportRequests: com.anry88.purrrfolio.repository.PaymentSupportRepository,
) {
    private val zone = ZoneId.of(properties.gameTimezone)

    fun locale(user: User): GameLocale = GameLocale.fromCode(user.language)

    fun config(): MiniAppConfigDto = MiniAppConfigDto(
        enabled = properties.miniapp.enabled,
        botUsername = properties.telegram.botUsername,
        languages = listOf(GameLocale.EN.code, GameLocale.RU.code),
        defaultLanguage = GameLocale.EN.code,
        starsCurrency = "XTR",
        packsPerOpen = properties.economy.cardsPerPack,
        freeCardIntervalHours = properties.economy.freeCardIntervalHours,
        craftPointsPerPack = CraftPolicy.POINTS_PER_PACK,
        marketPageSize = MARKET_PAGE_SIZE,
    )

    fun profile(user: User, firstName: String, username: String?): ProfileDto {
        val fresh = users.findById(user.id) ?: user
        val locale = locale(fresh)
        val quantities = ownedQuantities(fresh.id)
        val state = notifications.find(fresh.id)
        return ProfileDto(
            id = fresh.id,
            firstName = firstName,
            username = username,
            language = locale.code,
            xp = fresh.xp,
            packs = packs.getTotalAvailablePacks(fresh.id),
            craftPoints = fresh.craftPoints,
            ownedUnique = quantities.size,
            totalCards = catalog.cards.size,
            freeCard = freeCardAvailability(fresh),
            notifications = NotificationSettingsDto(
                enabled = state?.enabled ?: true,
                snoozedUntil = state?.snoozeUntil,
                mode = when {
                    state == null -> "on"
                    !state.enabled -> "off"
                    state.snoozeUntil?.isAfter(OffsetDateTime.now()) == true -> "paused"
                    else -> "on"
                },
            ),
            referralUrl = cardShareLinkService.referralUrl(fresh.id),
            createdAt = fresh.createdAt,
            telegramConnected = fresh.telegramUserId != null,
        )
    }

    fun catalog(user: User): CatalogDto {
        val locale = locale(user)
        val quantities = ownedQuantities(user.id)
        val summaries = catalog.collections.map { theme ->
            val themeCards = catalog.cardsByCollection(theme.id)
            val owned = themeCards.count { (quantities[it.id] ?: 0) > 0 }
            CollectionSummaryDto(
                id = theme.id,
                name = theme.nameFor(locale),
                owned = owned,
                total = themeCards.size,
                completed = themeCards.isNotEmpty() && owned == themeCards.size,
                claimed = isClaimed(user.id, themeCards.map { it.id }),
                special = themeCards.any { it.special },
            )
        }
        return CatalogDto(
            collections = summaries,
            totalCards = catalog.cards.size,
            ownedUnique = quantities.size,
        )
    }

    fun collection(user: User, collectionId: String): CollectionDetailDto? {
        val theme = runCatching { catalog.collection(collectionId) }.getOrNull() ?: return null
        val locale = locale(user)
        val quantities = ownedQuantities(user.id)
        val cards = catalog.cardsByCollection(theme.id).map { cardDto(it, quantities, locale) }
        val owned = cards.count { it.owned > 0 }
        return CollectionDetailDto(
            id = theme.id,
            name = theme.nameFor(locale),
            owned = owned,
            total = cards.size,
            completed = cards.isNotEmpty() && owned == cards.size,
            cards = cards,
        )
    }

    fun card(user: User, cardId: String): CardDto? {
        val card = runCatching { catalog.card(cardId) }.getOrNull() ?: return null
        return cardDto(card, ownedQuantities(user.id), locale(user))
    }

    fun ownedCards(user: User): List<CardDto> {
        val locale = locale(user)
        val quantities = ownedQuantities(user.id)
        return catalog.cards
            .filter { (quantities[it.id] ?: 0) > 0 }
            .sortedWith(compareBy({ it.rarity.displayRank }, { it.sortOrder }))
            .map { cardDto(it, quantities, locale) }
    }

    fun duplicates(user: User): List<CraftDuplicateDto> {
        val locale = locale(user)
        return userCards.findByUserId(user.id)
            .filter { TradePolicy.canOfferDuplicate(it.quantity) }
            .mapNotNull { owned ->
                runCatching { catalog.card(owned.cardId) }.getOrNull()?.let { card ->
                    CraftDuplicateDto(
                        card = cardDto(card, mapOf(card.id to owned.quantity), locale),
                        quantity = owned.quantity,
                        points = CraftPolicy.pointsFor(card.rarity),
                    )
                }
            }
            .sortedWith(compareBy({ it.card.rarity }, { it.card.name }))
    }

    fun craftState(user: User): CraftStateDto {
        val fresh = users.findById(user.id) ?: user
        return CraftStateDto(
            craftPoints = fresh.craftPoints,
            pointsPerPack = CraftPolicy.POINTS_PER_PACK,
            packs = packs.getTotalAvailablePacks(fresh.id),
            duplicates = duplicates(fresh),
        )
    }

    fun tradeState(user: User): TradeStateDto {
        val locale = locale(user)
        val quantities = ownedQuantities(user.id)
        val waiting = randomTrades.findWaitingTradesForUser(user.id).mapNotNull { trade ->
            runCatching { catalog.card(trade.cardId) }.getOrNull()?.let { card ->
                TradeWaitingDto(trade.id, cardDto(card, quantities, locale), trade.createdAt)
            }
        }
        return TradeStateDto(duplicates(user), waiting)
    }

    fun market(user: User, page: Int): MarketDto {
        val locale = locale(user)
        val quantities = ownedQuantities(user.id)
        val mine = market.findActiveListingsBySeller(user.id).map { listingDto(it, quantities, locale, mine = true) }
        val others = market.findAllActiveListings().filter { it.sellerId != user.id }
        val totalPages = maxOf((others.size + MARKET_PAGE_SIZE - 1) / MARKET_PAGE_SIZE, 1)
        val safePage = page.coerceIn(0, totalPages - 1)
        val browse = others.drop(safePage * MARKET_PAGE_SIZE).take(MARKET_PAGE_SIZE)
            .map { listingDto(it, quantities, locale, mine = false) }

        val incoming = mine.flatMap { listing ->
            market.findPendingOffersForTarget(UUID.fromString(listing.id))
                .mapNotNull { offer -> offerDto(offer, quantities, locale, canRespond = true) }
        }
        val outgoing = market.findOffersByUser(user.id)
            .filter { it.status.name == "PENDING" }
            .mapNotNull { offer -> offerDto(offer, quantities, locale, canRespond = false) }

        return MarketDto(
            myListings = mine,
            duplicates = duplicates(user),
            browse = MarketPageDto(page = safePage, totalPages = totalPages, items = browse),
            incomingOffers = incoming,
            outgoingOffers = outgoing,
        )
    }

    fun xp(user: User, page: Int, limit: Int = properties.miniapp.pageSize): XpPageDto {
        val fresh = users.findById(user.id) ?: user
        val total = acquisitions.countForUser(fresh.id)
        val totalPages = maxOf((total + limit - 1) / limit, 1)
        val safePage = page.coerceIn(0, totalPages - 1)
        val locale = locale(fresh)
        val quantities = ownedQuantities(fresh.id)
        val items = acquisitions.findPage(fresh.id, safePage * limit, limit).mapNotNull { row ->
            runCatching { catalog.card(row.cardId) }.getOrNull()?.let { card ->
                XpHistoryItemDto(
                    card = cardDto(card, quantities, locale),
                    quantity = row.quantity,
                    xpEach = row.xpEach,
                    source = row.source,
                    receivedAt = row.receivedAt,
                )
            }
        }
        return XpPageDto(xp = fresh.xp, page = safePage, totalPages = totalPages, items = items)
    }

    fun share(user: User, cardId: String): ShareDto? {
        val quantities = ownedQuantities(user.id)
        val card = runCatching { catalog.card(cardId) }.getOrNull() ?: return null
        if ((quantities[cardId] ?: 0) <= 0) return null
        val locale = locale(user)
        val referralUrl = cardShareLinkService.referralUrl(user.id)
        val text = "${card.nameFor(locale)} — Purrrfolio\n$referralUrl"
        return ShareDto(
            card = cardDto(card, quantities, locale),
            shareUrl = "https://t.me/share/url?url=${encode(referralUrl)}&text=${encode(card.nameFor(locale))}",
            referralUrl = referralUrl,
            text = text,
            inlineQuery = cardShareLinkService.inlineQuery(card, user.id),
        )
    }

    /** Purchases and support requests visible to their owner; the admin queue is separate. */
    fun support(user: User): SupportDto {
        val completed = payments.findByUserId(user.id)
            .filter { it.status.name == "COMPLETED" || it.status.name == "REFUNDED" }
        return SupportDto(
            payments = completed.map { payment ->
                val request = supportRequests.findByPaymentId(payment.id)
                SupportPaymentDto(
                    paymentId = payment.id,
                    packs = payment.packsGranted,
                    stars = payment.stars,
                    createdAt = payment.createdAt,
                    status = payment.status.name.lowercase(),
                    requestStatus = request?.status?.name?.lowercase(),
                    requestId = request?.id,
                    adminMessage = request?.adminMessage,
                )
            },
        )
    }

    fun shop(user: User): ShopDto {
        val pricing = properties.economy.starsPricing
        return ShopDto(
            currency = "XTR",
            bundles = listOf(
                StarsBundleDto(1, pricing.onePack),
                StarsBundleDto(3, pricing.threePacks),
                StarsBundleDto(5, pricing.fivePacks),
                StarsBundleDto(10, pricing.tenPacks),
            ),
            availablePacks = packs.getTotalAvailablePacks(user.id),
            telegramConnected = user.telegramUserId != null,
        )
    }

    fun cardDto(card: CardDefinition, quantities: Map<String, Int>, locale: GameLocale, today: java.time.LocalDate = currentDate()): CardDto {
        val theme = runCatching { catalog.collection(card.themeId) }.getOrNull()
        return CardDto(
            id = card.id,
            name = card.nameFor(locale),
            collectionId = card.themeId,
            collectionName = theme?.nameFor(locale) ?: card.themeId,
            rarity = card.rarity.name,
            rarityLabel = if (locale == GameLocale.RU) card.rarity.labelRu else card.rarity.labelEn,
            rarityEmoji = card.rarity.emoji,
            image = card.imagePath,
            special = card.special,
            limited = card.limited,
            event = card.event,
            owned = quantities[card.id] ?: 0,
            droppable = packOpeningService.isAvailable(card, today, isGroupChat = false),
        )
    }

    fun freeCardAvailability(user: User): FreeCardAvailabilityDto {
        val interval = properties.economy.freeCardIntervalHours.toLong()
        val last = user.lastFreeCardAt
        val due = last == null || !last.plusHours(interval).isAfter(OffsetDateTime.now())
        return FreeCardAvailabilityDto(
            available = due,
            lastClaimedAt = last,
            nextAvailableAt = last?.plusHours(interval),
        )
    }

    fun currentDate(): java.time.LocalDate = OffsetDateTime.now(zone).toLocalDate()

    fun collectionSummary(theme: ThemeDefinition, quantities: Map<String, Int>, locale: GameLocale): CollectionSummaryDto {
        val themeCards = catalog.cardsByCollection(theme.id)
        val owned = themeCards.count { (quantities[it.id] ?: 0) > 0 }
        return CollectionSummaryDto(
            id = theme.id,
            name = theme.nameFor(locale),
            owned = owned,
            total = themeCards.size,
            completed = themeCards.isNotEmpty() && owned == themeCards.size,
            claimed = false,
            special = themeCards.any { it.special },
        )
    }

    /** The reward is per catalog version; a grown catalog can be rewarded again. */
    private fun isClaimed(userId: Long, cardIds: List<String>): Boolean {
        if (cardIds.isEmpty()) return false
        val version = com.anry88.purrrfolio.collection.CollectionCompletionRewardService.catalogVersion(cardIds)
        return completionRewards.claimedThemeIds(userId, version).isNotEmpty()
    }

    fun quantities(userId: Long): Map<String, Int> = ownedQuantities(userId)

    private fun ownedQuantities(userId: Long): Map<String, Int> =
        userCards.findByUserId(userId).associate { it.cardId to it.quantity }

    private fun listingDto(listing: MarketListing, quantities: Map<String, Int>, locale: GameLocale, mine: Boolean): ListingDto {
        val card = runCatching { catalog.card(listing.cardId) }.getOrNull()
        return ListingDto(
            id = listing.id.toString(),
            card = card?.let { cardDto(it, quantities, locale) } ?: placeholderCard(listing.cardId),
            createdAt = listing.createdAt,
            mine = mine,
        )
    }

    private fun offerDto(offer: TradeOffer, quantities: Map<String, Int>, locale: GameLocale, canRespond: Boolean): OfferDto? {
        val target = market.findListingById(offer.targetListingId) ?: return null
        val offered = market.findListingById(offer.offeredListingId) ?: return null
        val targetCard = runCatching { catalog.card(target.cardId) }.getOrNull() ?: return null
        val offeredCard = runCatching { catalog.card(offered.cardId) }.getOrNull() ?: return null
        return OfferDto(
            id = offer.id.toString(),
            status = offer.status.name.lowercase(),
            targetCard = cardDto(targetCard, quantities, locale),
            offeredCard = cardDto(offeredCard, quantities, locale),
            createdAt = offer.createdAt,
            canRespond = canRespond,
        )
    }

    private fun placeholderCard(cardId: String) = CardDto(
        id = cardId,
        name = cardId,
        collectionId = "",
        collectionName = "",
        rarity = "COMMON",
        rarityLabel = "Common",
        rarityEmoji = "⚪",
        image = "",
        special = false,
        limited = false,
        event = null,
        owned = 0,
        droppable = false,
    )

    private fun encode(value: String): String = java.net.URLEncoder.encode(value, Charsets.UTF_8)

    companion object {
        /** The bot pages the marketplace five listings at a time; the Mini App keeps that rule. */
        const val MARKET_PAGE_SIZE = 5
    }
}
