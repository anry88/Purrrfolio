package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.ThemeDefinition
import com.anry88.purrrfolio.collection.CollectionCompletionRewardService
import com.anry88.purrrfolio.collection.CollectionService
import com.anry88.purrrfolio.collection.ThemeProgress
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.miniapp.MiniAppOperationRepository
import com.anry88.purrrfolio.pack.PackOpeningService
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.PackOpeningReceiptRepository
import com.anry88.purrrfolio.repository.PackDeliveryRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.repository.CardDrawSource
import com.fasterxml.jackson.databind.ObjectMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.time.LocalDate

sealed interface PackOpeningAttempt {
    data object NoPacks : PackOpeningAttempt

    data class Opened(
        val cards: List<CardDefinition>,
        val newCardIds: Set<String>,
        val affectedProgress: List<ThemeProgress>,
        val completedCollections: List<ThemeDefinition>,
        val remainingPacks: Int,
    ) : PackOpeningAttempt
}

@Service
class PackOpeningTransactionService(
    private val properties: PurrrfolioProperties,
    private val cardCatalog: CardCatalog,
    private val packOpeningService: PackOpeningService,
    private val collectionService: CollectionService,
    private val collectionCompletionRewardService: CollectionCompletionRewardService,
    private val userRepository: UserRepository,
    private val userCardRepository: UserCardRepository,
    private val packLedgerRepository: PackLedgerRepository,
    private val packOpeningReceiptRepository: PackOpeningReceiptRepository,
    private val packDeliveryRepository: PackDeliveryRepository,
    private val miniAppOperations: MiniAppOperationRepository,
    private val objectMapper: ObjectMapper,
    transactionManager: PlatformTransactionManager,
) {
    private val transactionTemplate = TransactionTemplate(transactionManager)

    /**
     * Serializes openings for one player by locking their user row. The balance
     * check, debit, inventory upsert, and completion reward all commit together.
     */
    fun open(userId: Long, date: LocalDate, fromGroupChat: Boolean, updateId: Long? = null, deliveryChatId: Long? = null): PackOpeningAttempt =
        transactionTemplate.execute {
            check(userRepository.lockById(userId)) { "Player $userId does not exist" }
            if (updateId != null) {
                packOpeningReceiptRepository.findByUpdateId(updateId)?.let { receipt ->
                    check(receipt.userId == userId) { "Telegram update $updateId belongs to another player" }
                    if (deliveryChatId != null) packDeliveryRepository.enqueue(updateId, deliveryChatId)
                    return@execute restore(
                        receipt.userId,
                        receipt.cardIds,
                        receipt.newCardIds,
                        receipt.completedCollectionIds,
                    )
                }
            }
            if (packLedgerRepository.getTotalAvailablePacks(userId) <= 0) {
                return@execute PackOpeningAttempt.NoPacks
            }

            val result = drawWithinLock(userId, date, fromGroupChat, updateId)
            if (updateId != null) {
                packOpeningReceiptRepository.insert(
                    updateId = updateId,
                    userId = userId,
                    cardIds = result.cards.map { it.id },
                    newCardIds = result.newCardIds,
                    completedCollectionIds = result.completedCollections.map { it.id },
                )
                if (deliveryChatId != null) packDeliveryRepository.enqueue(updateId, deliveryChatId)
            }
            result
        } ?: error("Pack opening transaction returned no result")

    /**
     * Mini App opening. The client operation id replaces the Telegram update id:
     * a replay restores the committed receipt instead of drawing again, and the
     * player row lock serializes it against a simultaneous bot opening.
     */
    fun openForMiniApp(userId: Long, operationId: String, date: LocalDate, fromGroupChat: Boolean = false): PackOpeningAttempt =
        transactionTemplate.execute {
            check(userRepository.lockById(userId)) { "Player $userId does not exist" }
            miniAppOperations.find(userId, operationId)?.let { stored ->
                check(stored.kind == PACK_OPEN_OPERATION) { "Operation id is already used for ${stored.kind}" }
                val receipt = objectMapper.readValue(stored.result, MiniAppPackReceipt::class.java)
                return@execute restore(userId, receipt.cardIds, receipt.newCardIds.toSet(), receipt.completedCollectionIds)
            }
            if (packLedgerRepository.getTotalAvailablePacks(userId) <= 0) {
                return@execute PackOpeningAttempt.NoPacks
            }
            val result = drawWithinLock(userId, date, fromGroupChat, updateId = null)
            miniAppOperations.insert(
                userId,
                operationId,
                PACK_OPEN_OPERATION,
                objectMapper.writeValueAsString(
                    MiniAppPackReceipt(
                        cardIds = result.cards.map { it.id },
                        newCardIds = result.newCardIds.toList(),
                        completedCollectionIds = result.completedCollections.map { it.id },
                    ),
                ),
            )
            result
        } ?: error("Pack opening transaction returned no result")

    /** Reads the committed receipt without locking the player during Telegram delivery. */
    fun restoreForDelivery(updateId: Long): Pair<Long, PackOpeningAttempt.Opened> {
        val receipt = checkNotNull(packOpeningReceiptRepository.findByUpdateId(updateId))
        return receipt.userId to restore(
            receipt.userId,
            receipt.cardIds,
            receipt.newCardIds,
            receipt.completedCollectionIds,
        )
    }

    /**
     * Debit, weighted roll, inventory grant, XP and completion rewards. Must run
     * with the player row already locked by the surrounding transaction.
     */
    private fun drawWithinLock(
        userId: Long,
        date: LocalDate,
        fromGroupChat: Boolean,
        updateId: Long?,
    ): PackOpeningAttempt.Opened {
        val inventoryBefore = userCardRepository.findByUserId(userId).mapTo(mutableSetOf()) { it.cardId }
        val cards = packOpeningService.rollCards(
            properties.economy.cardsPerPack,
            inventoryBefore,
            date,
            fromGroupChat,
        )
        check(cards.size == properties.economy.cardsPerPack) {
            "Pack roll returned ${cards.size} cards instead of ${properties.economy.cardsPerPack}"
        }

        packLedgerRepository.addPacks(userId, OPENED_PACK_SOURCE, -1)
        userCardRepository.addDrawnCards(userId, cards, CardDrawSource.PACK, updateId)
        val completedCollections = collectionCompletionRewardService.claimCompletedCollections(userId)

        val inventoryAfter = inventoryBefore + cards.map { it.id }
        val affectedThemeIds = cards.mapTo(linkedSetOf()) { it.themeId }
        val affectedProgress = collectionService.buildThemeProgress(inventoryAfter, emptySet())
            .filter { it.themeId in affectedThemeIds }

        return PackOpeningAttempt.Opened(
            cards = cards,
            newCardIds = cards.map { it.id }.filterNotTo(linkedSetOf()) { it in inventoryBefore },
            affectedProgress = affectedProgress,
            completedCollections = completedCollections,
            remainingPacks = packLedgerRepository.getTotalAvailablePacks(userId),
        )
    }

    private fun restore(
        userId: Long,
        cardIds: List<String>,
        newCardIds: Set<String>,
        completedCollectionIds: List<String>,
    ): PackOpeningAttempt.Opened {
        val cards = cardIds.map(cardCatalog::card)
        val affectedThemeIds = cards.mapTo(linkedSetOf()) { it.themeId }
        val ownedIds = userCardRepository.findByUserId(userId).mapTo(mutableSetOf()) { it.cardId }
        return PackOpeningAttempt.Opened(
            cards = cards,
            newCardIds = newCardIds,
            affectedProgress = collectionService.buildThemeProgress(ownedIds, emptySet())
                .filter { it.themeId in affectedThemeIds },
            completedCollections = completedCollectionIds.map(cardCatalog::collection),
            remainingPacks = packLedgerRepository.getTotalAvailablePacks(userId),
        )
    }

    private data class MiniAppPackReceipt(
        val cardIds: List<String> = emptyList(),
        val newCardIds: List<String> = emptyList(),
        val completedCollectionIds: List<String> = emptyList(),
    )

    companion object {
        const val OPENED_PACK_SOURCE = "opened"
        const val PACK_OPEN_OPERATION = "pack_open"
    }
}
