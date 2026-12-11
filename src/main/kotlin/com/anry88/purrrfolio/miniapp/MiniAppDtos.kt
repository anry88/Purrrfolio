package com.anry88.purrrfolio.miniapp

import java.time.OffsetDateTime

/**
 * Read models for the Mini App. Every field is derived from the existing bot
 * catalog, inventory and economy tables; the client never sends a player id or a
 * chat context that could widen what it is allowed to see.
 */
data class MiniAppConfigDto(
    val enabled: Boolean,
    val botUsername: String,
    val languages: List<String>,
    val defaultLanguage: String,
    val starsCurrency: String,
    val packsPerOpen: Int,
    val freeCardIntervalHours: Int,
    val craftPointsPerPack: Int,
    val marketPageSize: Int,
)

data class CardDto(
    val id: String,
    val name: String,
    val collectionId: String,
    val collectionName: String,
    val rarity: String,
    val rarityLabel: String,
    val rarityEmoji: String,
    val image: String,
    val special: Boolean,
    val limited: Boolean,
    val event: String?,
    val owned: Int,
    /** Whether the card can still drop today in a private chat (seasonal windows). */
    val droppable: Boolean,
)

data class CollectionSummaryDto(
    val id: String,
    val name: String,
    val owned: Int,
    val total: Int,
    val completed: Boolean,
    val claimed: Boolean,
    val special: Boolean,
)

data class CollectionDetailDto(
    val id: String,
    val name: String,
    val owned: Int,
    val total: Int,
    val completed: Boolean,
    val cards: List<CardDto>,
)

data class CatalogDto(
    val collections: List<CollectionSummaryDto>,
    val totalCards: Int,
    val ownedUnique: Int,
)

data class NotificationSettingsDto(
    val enabled: Boolean,
    val snoozedUntil: OffsetDateTime?,
    val mode: String,
)

data class FreeCardAvailabilityDto(
    val available: Boolean,
    val lastClaimedAt: OffsetDateTime?,
    val nextAvailableAt: OffsetDateTime?,
)

data class ProfileDto(
    val id: Long,
    val firstName: String,
    val username: String?,
    val language: String,
    val xp: Long,
    val packs: Int,
    val craftPoints: Int,
    val ownedUnique: Int,
    val totalCards: Int,
    val freeCard: FreeCardAvailabilityDto,
    val notifications: NotificationSettingsDto,
    val referralUrl: String,
    val createdAt: OffsetDateTime,
    val telegramConnected: Boolean = true,
)

data class ProgressDto(
    val collectionId: String,
    val owned: Int,
    val total: Int,
    val completed: Boolean,
)

data class PackOpenDto(
    val status: String,
    val cards: List<CardDto> = emptyList(),
    val newCardIds: List<String> = emptyList(),
    val completedCollections: List<CollectionSummaryDto> = emptyList(),
    val progress: List<ProgressDto> = emptyList(),
    val remainingPacks: Int = 0,
)

data class FreeCardResultDto(
    val status: String,
    val card: CardDto? = null,
    val isNew: Boolean = false,
    val completedCollections: List<CollectionSummaryDto> = emptyList(),
    val claimedAt: OffsetDateTime? = null,
    val nextAvailableAt: OffsetDateTime? = null,
)

data class CraftDuplicateDto(
    val card: CardDto,
    val quantity: Int,
    val points: Int,
)

data class CraftStateDto(
    val craftPoints: Int,
    val pointsPerPack: Int,
    val packs: Int,
    val duplicates: List<CraftDuplicateDto>,
)

data class CraftResultDto(
    val status: String,
    val cardId: String? = null,
    val gained: Int = 0,
    val craftPoints: Int = 0,
    val packsBuilt: Int = 0,
    val availablePacks: Int = 0,
    val duplicates: List<CraftDuplicateDto> = emptyList(),
)

data class TradeWaitingDto(
    val tradeId: Long,
    val card: CardDto,
    val createdAt: OffsetDateTime,
)

data class TradeStateDto(
    val duplicates: List<CraftDuplicateDto>,
    val waiting: List<TradeWaitingDto>,
)

data class TradeResultDto(
    val status: String,
    val offeredCard: CardDto? = null,
    val receivedCard: CardDto? = null,
    val tradeId: Long? = null,
    val waiting: List<TradeWaitingDto> = emptyList(),
)

data class ListingDto(
    val id: String,
    val card: CardDto,
    val createdAt: OffsetDateTime,
    val mine: Boolean,
)

data class OfferDto(
    val id: String,
    val status: String,
    val targetCard: CardDto,
    val offeredCard: CardDto,
    val createdAt: OffsetDateTime,
    /** True when the viewer owns the target listing and may accept or reject. */
    val canRespond: Boolean,
)

data class MarketPageDto(
    val page: Int,
    val totalPages: Int,
    val items: List<ListingDto>,
)

data class MarketDto(
    val myListings: List<ListingDto>,
    val duplicates: List<CraftDuplicateDto>,
    val browse: MarketPageDto,
    val incomingOffers: List<OfferDto>,
    val outgoingOffers: List<OfferDto>,
)

data class MarketActionResultDto(
    val status: String,
    val listingId: String? = null,
    val offerId: String? = null,
)

data class XpHistoryItemDto(
    val card: CardDto,
    val quantity: Int,
    val xpEach: Int,
    val source: String,
    val receivedAt: OffsetDateTime?,
)

data class XpPageDto(
    val xp: Long,
    val page: Int,
    val totalPages: Int,
    val items: List<XpHistoryItemDto>,
)

data class ShareDto(
    val card: CardDto,
    val shareUrl: String,
    val referralUrl: String,
    val text: String,
    /** Inline-query string that makes the bot return the photo card with the named link. */
    val inlineQuery: String,
)

data class StarsBundleDto(
    val packs: Int,
    val stars: Int,
)

data class ShopDto(
    val currency: String,
    val bundles: List<StarsBundleDto>,
    val availablePacks: Int,
    val telegramConnected: Boolean = true,
)

data class SupportPaymentDto(
    val paymentId: Long,
    val packs: Int,
    val stars: Int,
    val createdAt: OffsetDateTime,
    val status: String,
    val requestStatus: String?,
    /** Present when a support request exists, so the player can answer a clarification. */
    val requestId: Long? = null,
    /** The question or decision written by the support team. */
    val adminMessage: String? = null,
)

data class SupportDto(
    val payments: List<SupportPaymentDto>,
)

data class SupportResultDto(
    val status: String,
    val requestId: Long? = null,
)

data class InvoiceDto(val packs: Int, val stars: Int, val invoiceLink: String)

data class ChatInvoiceDto(val packs: Int, val stars: Int)

data class RankEntryDto(val rank: Int, val name: String, val xp: Long, val mine: Boolean)

data class RankDto(
    val chatId: Long,
    val page: Int,
    val totalPages: Int,
    val entries: List<RankEntryDto>,
    val ownXp: Long?,
)

data class RaffleWinnerDto(val name: String, val packs: Int, val mine: Boolean)

data class RaffleDto(
    val chatId: Long,
    val raffledAt: OffsetDateTime?,
    val memberCount: Int,
    val packsGranted: Int,
    val winners: List<RaffleWinnerDto>,
)

data class AdminSupportDto(
    val requestId: Long,
    val paymentId: Long,
    val telegramUserId: Long,
    val packs: Int,
    val stars: Int,
    val reason: String,
    val status: String,
    val adminMessage: String?,
    val createdAt: OffsetDateTime,
)
