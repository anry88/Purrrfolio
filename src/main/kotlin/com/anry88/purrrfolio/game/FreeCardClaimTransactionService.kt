package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.catalog.ThemeDefinition
import com.anry88.purrrfolio.collection.CollectionCompletionRewardService
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.miniapp.MiniAppOperationRepository
import com.anry88.purrrfolio.pack.PackOpeningService
import com.anry88.purrrfolio.repository.*
import com.fasterxml.jackson.databind.ObjectMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.time.OffsetDateTime

sealed interface FreeCardAttempt {
    data class Wait(val lastClaimedAt: OffsetDateTime?) : FreeCardAttempt
    data class Claimed(val card: CardDefinition, val isNew: Boolean,
                       val completedCollections: List<ThemeDefinition>, val claimedAt: OffsetDateTime) : FreeCardAttempt
}

@Service
class FreeCardClaimTransactionService(
    private val properties: PurrrfolioProperties,
    private val catalog: CardCatalog,
    private val roller: PackOpeningService,
    private val users: UserRepository,
    private val inventory: UserCardRepository,
    private val receipts: FreeCardReceiptRepository,
    private val completionRewards: CollectionCompletionRewardService,
    private val miniAppOperations: MiniAppOperationRepository,
    private val objectMapper: ObjectMapper,
    transactionManager: PlatformTransactionManager,
) {
    private val transactions = TransactionTemplate(transactionManager)

    fun claim(userId: Long, now: OffsetDateTime, fromGroupChat: Boolean, updateId: Long?): FreeCardAttempt =
        transactions.execute {
            check(users.lockById(userId))
            if (updateId != null) receipts.find(updateId)?.let { receipt ->
                check(receipt.userId == userId) { "Free-card update belongs to another player" }
                return@execute FreeCardAttempt.Claimed(catalog.card(receipt.cardId), receipt.isNew,
                    receipt.completedCollectionIds.map(catalog::collection), receipt.createdAt)
            }
            if (!users.claimFreeCardIfDue(userId, now, properties.economy.freeCardIntervalHours)) {
                return@execute FreeCardAttempt.Wait(users.findById(userId)?.lastFreeCardAt)
            }
            claimWithinLock(userId, now, fromGroupChat, updateId)
        } ?: error("Free-card transaction returned no result")

    /**
     * Mini App claim. The client operation id replaces the Telegram update id so a
     * retry replays the stored card instead of rolling again; the cooldown marker
     * still lives in `users.last_free_card_at` and is shared with the bot.
     */
    fun claimForMiniApp(userId: Long, now: OffsetDateTime, operationId: String, fromGroupChat: Boolean = false): FreeCardAttempt =
        transactions.execute {
            check(users.lockById(userId))
            miniAppOperations.find(userId, operationId)?.let { stored ->
                check(stored.kind == FREE_CARD_OPERATION) { "Operation id is already used for ${stored.kind}" }
                val receipt = objectMapper.readValue(stored.result, MiniAppFreeCardReceipt::class.java)
                return@execute FreeCardAttempt.Claimed(
                    catalog.card(receipt.cardId),
                    receipt.isNew,
                    receipt.completedCollectionIds.map(catalog::collection),
                    receipt.claimedAt,
                )
            }
            if (!users.claimFreeCardIfDue(userId, now, properties.economy.freeCardIntervalHours)) {
                return@execute FreeCardAttempt.Wait(users.findById(userId)?.lastFreeCardAt)
            }
            val attempt = claimWithinLock(userId, now, fromGroupChat, updateId = null)
            miniAppOperations.insert(
                userId,
                operationId,
                FREE_CARD_OPERATION,
                objectMapper.writeValueAsString(
                    MiniAppFreeCardReceipt(
                        cardId = attempt.card.id,
                        isNew = attempt.isNew,
                        completedCollectionIds = attempt.completedCollections.map { it.id },
                        claimedAt = attempt.claimedAt,
                    ),
                ),
            )
            attempt
        } ?: error("Free-card transaction returned no result")

    /** Cooldown is already claimed and the player row is locked by the caller. */
    private fun claimWithinLock(
        userId: Long,
        now: OffsetDateTime,
        fromGroupChat: Boolean,
        updateId: Long?,
    ): FreeCardAttempt.Claimed {
        val owned = inventory.findByUserId(userId).mapTo(mutableSetOf()) { it.cardId }
        val card = roller.rollCards(1, owned, now.toLocalDate(), fromGroupChat).single()
        inventory.addDrawnCards(userId, listOf(card), CardDrawSource.FREE_CARD, updateId, now)
        val completed = completionRewards.claimCompletedCollections(userId)
        if (updateId != null) receipts.insert(updateId,
            FreeCardReceipt(userId, card.id, card.id !in owned, completed.map { it.id }, now))
        return FreeCardAttempt.Claimed(card, card.id !in owned, completed, now)
    }

    private data class MiniAppFreeCardReceipt(
        val cardId: String = "",
        val isNew: Boolean = false,
        val completedCollectionIds: List<String> = emptyList(),
        val claimedAt: OffsetDateTime = OffsetDateTime.now(),
    )

    companion object {
        const val FREE_CARD_OPERATION = "free_card"
    }
}
