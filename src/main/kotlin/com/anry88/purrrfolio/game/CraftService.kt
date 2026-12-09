package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.craft.CraftPolicy
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.trade.TradePolicy
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate

sealed interface CraftOutcome {
    data object UnknownCard : CraftOutcome
    data object NoDuplicate : CraftOutcome

    data class Melted(
        val card: CardDefinition,
        val gained: Int,
        val craftPoints: Int,
        val packsBuilt: Int,
        val availablePacks: Int,
    ) : CraftOutcome
}

/**
 * Duplicate-to-pack crafting. Burning a duplicate, updating the point balance and
 * granting any completed pack commit in one transaction under the player row lock,
 * so a double tap or a simultaneous bot/Mini App action cannot spend a copy twice.
 */
@Service
class CraftService(
    private val cardCatalog: CardCatalog,
    private val userRepository: UserRepository,
    private val userCardRepository: UserCardRepository,
    private val packLedgerRepository: PackLedgerRepository,
    private val metrics: GameMetrics,
    transactionManager: PlatformTransactionManager,
) {
    private val transactions = TransactionTemplate(transactionManager)

    fun melt(userId: Long, cardId: String): CraftOutcome = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val card = runCatching { cardCatalog.card(cardId) }.getOrNull() ?: return@execute CraftOutcome.UnknownCard
        val owned = userCardRepository.findByUserIdAndCardId(userId, cardId)
        if (owned == null || !TradePolicy.canOfferDuplicate(owned.quantity)) {
            return@execute CraftOutcome.NoDuplicate
        }
        userCardRepository.removeCard(userId, cardId, 1)
        val gained = CraftPolicy.pointsFor(card.rarity)
        val current = userRepository.findById(userId)?.craftPoints ?: 0
        val result = CraftPolicy.addPoints(current, gained)
        userRepository.updateCraftPoints(userId, result.leftover)
        metrics.craftMelted(card.rarity.name, gained)
        if (result.packs > 0) {
            packLedgerRepository.addPacks(userId, CRAFT_PACK_SOURCE, result.packs)
            metrics.craftPackBuilt(result.packs)
        }
        CraftOutcome.Melted(
            card = card,
            gained = gained,
            craftPoints = result.leftover,
            packsBuilt = result.packs,
            availablePacks = packLedgerRepository.getTotalAvailablePacks(userId),
        )
    } ?: error("Craft transaction returned no result")

    companion object {
        const val CRAFT_PACK_SOURCE = "craft"
    }
}
