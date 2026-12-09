package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.repository.RandomTradeRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.trade.TradePolicy
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate

sealed interface RandomTradeOutcome {
    data object UnknownCard : RandomTradeOutcome
    data object NoDuplicate : RandomTradeOutcome
    data class Waiting(val tradeId: Long, val card: CardDefinition) : RandomTradeOutcome
    data class Matched(
        val receivedCard: CardDefinition,
        val peerUserId: Long,
        val offeredCard: CardDefinition,
    ) : RandomTradeOutcome
}

/**
 * Random-trade pool. Removing the duplicate, enqueueing it and matching it against
 * another waiting player happen in one transaction; a failed enqueue can no longer
 * leave the collection short by one card.
 */
@Service
class RandomTradeService(
    private val cardCatalog: CardCatalog,
    private val userRepository: UserRepository,
    private val userCardRepository: UserCardRepository,
    private val randomTradeRepository: RandomTradeRepository,
    transactionManager: PlatformTransactionManager,
) {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val transactions = TransactionTemplate(transactionManager)

    fun offer(userId: Long, cardId: String): RandomTradeOutcome = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val card = runCatching { cardCatalog.card(cardId) }.getOrNull() ?: return@execute RandomTradeOutcome.UnknownCard
        val owned = userCardRepository.findByUserIdAndCardId(userId, cardId)
        if (owned == null || !TradePolicy.canOfferDuplicate(owned.quantity)) {
            return@execute RandomTradeOutcome.NoDuplicate
        }
        userCardRepository.removeCard(userId, cardId, 1)
        val mine = randomTradeRepository.addToPool(userId, cardId)
        val match = randomTradeRepository.findFirstMatchForUpdate(mine.id, userId, cardId)
        if (match == null) {
            return@execute RandomTradeOutcome.Waiting(mine.id, card)
        }
        check(randomTradeRepository.matchTrades(mine.id, match.id)) {
            "Random-trade pair changed while locked"
        }
        // Both cards left their owners' collections when enqueued; deal them out now.
        userCardRepository.addCards(userId, listOf(match.cardId), "random_trade")
        userCardRepository.addCards(match.userId, listOf(cardId), "random_trade")
        logger.info("Random trade matched: user {} card {} with user {} card {}", userId, cardId, match.userId, match.cardId)
        RandomTradeOutcome.Matched(
            receivedCard = cardCatalog.card(match.cardId),
            peerUserId = match.userId,
            offeredCard = card,
        )
    } ?: error("Random trade transaction returned no result")

    /** Returns one of the player's waiting pool entries to their collection. */
    fun returnToOwner(userId: Long, tradeId: Long): CardDefinition? = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val trade = randomTradeRepository.findWaitingTradesForUser(userId).firstOrNull { it.id == tradeId }
            ?: return@execute null
        if (!randomTradeRepository.cancelTrade(tradeId)) return@execute null
        userCardRepository.addCards(userId, listOf(trade.cardId), "random_trade_return")
        runCatching { cardCatalog.card(trade.cardId) }.getOrNull()
    }
}
