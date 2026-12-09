package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.models.MarketListing
import com.anry88.purrrfolio.models.MarketListingStatus
import com.anry88.purrrfolio.models.TradeOffer
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.MarketRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.trade.TradePolicy
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.util.UUID

data class MarketplaceSettlement(
    val targetOwner: User,
    val offerOwner: User,
    val targetCardId: String,
    val offeredCardId: String,
)

data class MarketplaceRejection(
    val targetOwner: User,
    val offerOwner: User,
)

sealed interface ListingOutcome {
    data object UnknownCard : ListingOutcome
    data object NoDuplicate : ListingOutcome
    data class Listed(val listing: MarketListing, val card: CardDefinition) : ListingOutcome
}

/**
 * Marketplace escrow and settlement shared by the bot and the Mini App.
 *
 * Listing and returning move exactly one duplicate in and out of escrow inside a
 * transaction. Acceptance locks both listings and swaps the escrowed cards before
 * marking them SOLD, so a repeated or concurrent request cannot settle twice.
 */
@Service
class MarketService(
    private val cardCatalog: CardCatalog,
    private val userRepository: UserRepository,
    private val userCardRepository: UserCardRepository,
    private val marketRepository: MarketRepository,
    private val metrics: GameMetrics,
    transactionManager: PlatformTransactionManager,
) {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val transactions = TransactionTemplate(transactionManager)

    fun list(userId: Long, cardId: String): ListingOutcome = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val card = runCatching { cardCatalog.card(cardId) }.getOrNull() ?: return@execute ListingOutcome.UnknownCard
        val owned = userCardRepository.findByUserIdAndCardId(userId, cardId)
        if (owned == null || !TradePolicy.canOfferDuplicate(owned.quantity)) {
            return@execute ListingOutcome.NoDuplicate
        }
        // Keep one copy in the collection; only the duplicate goes to the market.
        userCardRepository.removeCard(userId, cardId, 1)
        ListingOutcome.Listed(marketRepository.createListing(userId, cardId), card)
    } ?: error("Market listing transaction returned no result")

    /** Rolls a listing back when the seller cannot be reached for offers. */
    fun delistUnreachable(listingId: UUID) {
        transactions.executeWithoutResult {
            val listing = marketRepository.findListingById(listingId) ?: return@executeWithoutResult
            if (!marketRepository.cancelActiveListing(listingId)) return@executeWithoutResult
            marketRepository.cancelPendingOffersForListing(listingId)
            userCardRepository.addCards(listing.sellerId, listOf(listing.cardId), "market_return")
            metrics.marketOffer("unreachable")
        }
    }

    fun returnListing(userId: Long, listingId: UUID): Boolean = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val listing = marketRepository.findListingById(listingId) ?: return@execute false
        if (listing.sellerId != userId) return@execute false
        if (!marketRepository.cancelActiveListing(listingId)) return@execute false
        userCardRepository.addCards(userId, listOf(listing.cardId), "market_return")
        true
    } == true

    fun createOffer(userId: Long, targetId: UUID, offeredId: UUID): TradeOffer? = transactions.execute {
        check(userRepository.lockById(userId)) { "Player $userId does not exist" }
        val target = marketRepository.findListingById(targetId) ?: return@execute null
        val offered = marketRepository.findListingById(offeredId) ?: return@execute null
        if (
            target.status != MarketListingStatus.ACTIVE ||
            offered.status != MarketListingStatus.ACTIVE ||
            offered.sellerId != userId ||
            target.sellerId == userId
        ) {
            return@execute null
        }
        marketRepository.createTradeOffer(targetId, offeredId).also { metrics.marketOffer("created") }
    }

    fun acceptOffer(offerId: UUID, actingUserId: Long): MarketplaceSettlement? = try {
        transactions.execute {
            val offer = marketRepository.findOfferByIdForUpdate(offerId) ?: return@execute null
            if (offer.status.name != "PENDING") return@execute null

            // Lock both escrowed cards in a stable order. An ACTIVE listing proves the
            // owner still has that card reserved for this exchange.
            val locked = marketRepository.findListingsByIdsForUpdate(offer.targetListingId, offer.offeredListingId)
                .associateBy { it.id }
            val targetListing = locked[offer.targetListingId] ?: return@execute null
            val offeredListing = locked[offer.offeredListingId] ?: return@execute null
            if (targetListing.status != MarketListingStatus.ACTIVE || offeredListing.status != MarketListingStatus.ACTIVE) {
                return@execute null
            }
            if (targetListing.sellerId != actingUserId || targetListing.sellerId == offeredListing.sellerId) {
                return@execute null
            }

            val targetOwner = userRepository.findById(targetListing.sellerId) ?: return@execute null
            val offerOwner = userRepository.findById(offeredListing.sellerId) ?: return@execute null

            userCardRepository.addCards(targetOwner.id, listOf(offeredListing.cardId), "market_trade")
            userCardRepository.addCards(offerOwner.id, listOf(targetListing.cardId), "market_trade")
            marketRepository.markListingSold(offer.targetListingId)
            marketRepository.markListingSold(offer.offeredListingId)
            marketRepository.acceptTradeOffer(offer.id)
            metrics.marketOffer("accepted")
            MarketplaceSettlement(targetOwner, offerOwner, targetListing.cardId, offeredListing.cardId)
        }
    } catch (e: Exception) {
        logger.error("Failed to settle marketplace offer", e)
        null
    }

    fun rejectOffer(offerId: UUID, actingUserId: Long): MarketplaceRejection? = try {
        transactions.execute {
            val offer = marketRepository.findOfferByIdForUpdate(offerId) ?: return@execute null
            if (offer.status.name != "PENDING") return@execute null
            val listings = marketRepository.findListingsByIdsForUpdate(offer.targetListingId, offer.offeredListingId)
                .associateBy { it.id }
            val targetListing = listings[offer.targetListingId] ?: return@execute null
            val offeredListing = listings[offer.offeredListingId] ?: return@execute null
            if (targetListing.sellerId != actingUserId) return@execute null
            val targetOwner = userRepository.findById(targetListing.sellerId) ?: return@execute null
            val offerOwner = userRepository.findById(offeredListing.sellerId) ?: return@execute null
            marketRepository.rejectTradeOffer(offer.id)
            metrics.marketOffer("rejected")
            MarketplaceRejection(targetOwner, offerOwner)
        }
    } catch (e: Exception) {
        logger.error("Failed to reject marketplace offer", e)
        null
    }
}
