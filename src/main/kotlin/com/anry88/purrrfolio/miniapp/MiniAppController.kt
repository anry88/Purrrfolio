package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.repository.NotificationRepository
import com.anry88.purrrfolio.repository.PaymentRepository
import com.anry88.purrrfolio.repository.PaymentSupportRepository
import com.anry88.purrrfolio.repository.UserRepository
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import java.time.OffsetDateTime
import java.util.UUID

data class LanguageRequest(val language: String = "")
data class NotificationRequest(val mode: String = "")
data class OperationRequest(val operationId: String = "", val chatId: Long? = null)
data class CardOperationRequest(val operationId: String = "", val cardId: String = "")
data class InvoiceRequest(val packs: Int = 0)
data class SupportRequest(val paymentId: Long = 0, val reason: String = "")
data class SupportAnswerRequest(val answer: String = "")
data class AdminDecisionRequest(val reason: String = "")

data class OfferRequest(
    val operationId: String = "",
    val targetListingId: String = "",
    val offeredListingId: String = "",
)

private const val INIT_DATA_HEADER = "X-Telegram-Init-Data"

@RestController
@RequestMapping("/api/miniapp", produces = [MediaType.APPLICATION_JSON_VALUE])
class MiniAppController(
    private val properties: com.anry88.purrrfolio.config.PurrrfolioProperties,
    private val auth: MiniAppAuthService,
    private val query: MiniAppQueryService,
    private val game: MiniAppGameService,
    private val users: UserRepository,
    private val notifications: NotificationRepository,
    private val payments: PaymentRepository,
    private val paymentSupport: PaymentSupportRepository,
    private val paymentService: MiniAppPaymentService,
    private val groupService: MiniAppGroupService,
) {
    @GetMapping("/config")
    fun config(): MiniAppConfigDto = query.config()

    @PostMapping("/session")
    fun session(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): ProfileDto {
        val session = auth.authenticate(initData)
        return query.profile(session.user, session.telegram.firstName, session.telegram.username)
    }

    @GetMapping("/me")
    fun me(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): ProfileDto {
        val session = auth.authenticate(initData)
        return query.profile(session.user, session.telegram.firstName, session.telegram.username)
    }

    @PatchMapping("/me/language")
    fun updateLanguage(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: LanguageRequest,
    ): ProfileDto {
        val session = auth.authenticate(initData)
        val locale = GameLocale.entries.firstOrNull { it.code == request.language.trim().lowercase() }
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported language")
        users.updateLanguage(session.user.id, locale.code)
        return query.profile(session.user, session.telegram.firstName, session.telegram.username)
    }

    @PatchMapping("/me/notifications")
    fun updateNotifications(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: NotificationRequest,
    ): ProfileDto {
        val session = auth.authenticate(initData)
        val now = OffsetDateTime.now()
        when (request.mode.trim().lowercase()) {
            "on" -> notifications.setPreference(session.user.id, enabled = true, snoozeUntil = null)
            "off" -> notifications.setPreference(session.user.id, enabled = false, snoozeUntil = null)
            "10h" -> notifications.setPreference(session.user.id, enabled = true, snoozeUntil = now.plusHours(10))
            "1d" -> notifications.setPreference(session.user.id, enabled = true, snoozeUntil = now.plusHours(24))
            "3d" -> notifications.setPreference(session.user.id, enabled = true, snoozeUntil = now.plusHours(72))
            else -> throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported notification mode")
        }
        return query.profile(session.user, session.telegram.firstName, session.telegram.username)
    }

    @GetMapping("/catalog")
    fun catalog(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): CatalogDto =
        query.catalog(auth.authenticate(initData).user)

    @GetMapping("/collections/{collectionId}")
    fun collection(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable collectionId: String,
    ): CollectionDetailDto {
        val user = auth.authenticate(initData).user
        return query.collection(user, collectionId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown collection")
    }

    @GetMapping("/cards/{cardId}")
    fun card(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable cardId: String,
    ): CardDto {
        val user = auth.authenticate(initData).user
        return query.card(user, cardId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown card")
    }

    @GetMapping("/owned")
    fun owned(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): List<CardDto> =
        query.ownedCards(auth.authenticate(initData).user)

    @PostMapping("/packs/open")
    fun openPack(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: OperationRequest,
    ): PackOpenDto {
        val session = auth.authenticate(initData)
        return game.openPack(session.user, requireOperation(request.operationId), request.chatId)
    }

    @PostMapping("/free-card")
    fun freeCard(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: OperationRequest,
    ): FreeCardResultDto {
        val session = auth.authenticate(initData)
        return game.claimFreeCard(session.user, requireOperation(request.operationId), request.chatId)
    }

    @GetMapping("/craft")
    fun craft(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): CraftStateDto =
        query.craftState(auth.authenticate(initData).user)

    @PostMapping("/craft")
    fun craftCard(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: CardOperationRequest,
    ): CraftResultDto {
        val session = auth.authenticate(initData)
        return game.craft(session.user, requireOperation(request.operationId), requireCard(request.cardId))
    }

    @GetMapping("/trade")
    fun trade(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): TradeStateDto =
        query.tradeState(auth.authenticate(initData).user)

    @PostMapping("/trade")
    fun offerTrade(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: CardOperationRequest,
    ): TradeResultDto {
        val session = auth.authenticate(initData)
        return game.offerTrade(session.user, requireOperation(request.operationId), requireCard(request.cardId))
    }

    @PostMapping("/trade/{tradeId}/return")
    fun returnTrade(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable tradeId: Long,
    ): TradeResultDto {
        val session = auth.authenticate(initData)
        return game.returnTrade(session.user, tradeId)
    }

    @GetMapping("/market")
    fun market(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestParam(defaultValue = "0") page: Int,
    ): MarketDto = query.market(auth.authenticate(initData).user, page)

    @PostMapping("/market/listings")
    fun listCard(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: CardOperationRequest,
    ): MarketActionResultDto {
        val session = auth.authenticate(initData)
        return game.listCard(session.user, requireOperation(request.operationId), requireCard(request.cardId))
    }

    @PostMapping("/market/listings/{listingId}/return")
    fun returnListing(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable listingId: String,
    ): MarketActionResultDto {
        val session = auth.authenticate(initData)
        return game.returnListing(session.user, requireUuid(listingId))
    }

    @PostMapping("/market/offers")
    fun createOffer(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: OfferRequest,
    ): MarketActionResultDto {
        val session = auth.authenticate(initData)
        return game.createOffer(
            session.user,
            requireOperation(request.operationId),
            requireUuid(request.targetListingId),
            requireUuid(request.offeredListingId),
        )
    }

    @PostMapping("/market/offers/{offerId}/accept")
    fun acceptOffer(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable offerId: String,
    ): MarketActionResultDto {
        val session = auth.authenticate(initData)
        return game.acceptOffer(session.user, requireUuid(offerId))
    }

    @PostMapping("/market/offers/{offerId}/reject")
    fun rejectOffer(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable offerId: String,
    ): MarketActionResultDto {
        val session = auth.authenticate(initData)
        return game.rejectOffer(session.user, requireUuid(offerId))
    }

    @GetMapping("/xp")
    fun xp(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestParam(defaultValue = "0") page: Int,
    ): XpPageDto = query.xp(auth.authenticate(initData).user, page)

    @GetMapping("/share/{cardId}")
    fun share(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable cardId: String,
    ): ShareDto {
        val user = auth.authenticate(initData).user
        return query.share(user, cardId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Card is not in the collection")
    }

    @GetMapping("/shop")
    fun shop(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): ShopDto =
        query.shop(auth.authenticate(initData).user)

    @GetMapping("/support")
    fun support(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): SupportDto {
        val user = auth.authenticate(initData).user
        val completed = payments.findByUserId(user.id).filter { it.status.name == "COMPLETED" || it.status.name == "REFUNDED" }
        return SupportDto(
            payments = completed.map { payment ->
                val request = paymentSupport.findByPaymentId(payment.id)
                SupportPaymentDto(
                    paymentId = payment.id,
                    packs = payment.packsGranted,
                    stars = payment.stars,
                    createdAt = payment.createdAt,
                    status = payment.status.name.lowercase(),
                    requestStatus = request?.status?.name?.lowercase(),
                )
            },
        )
    }

    @PostMapping("/shop/invoice")
    fun invoice(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: InvoiceRequest,
    ): InvoiceDto {
        val session = auth.authenticate(initData)
        return paymentService.invoice(session.user, request.packs)
    }

    @PostMapping("/support")
    fun requestRefund(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestBody request: SupportRequest,
    ): SupportResultDto {
        val session = auth.authenticate(initData)
        return paymentService.requestRefund(session.user, request.paymentId, request.reason)
    }

    @PostMapping("/support/{requestId}/answer")
    fun answerSupport(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable requestId: Long,
        @RequestBody request: SupportAnswerRequest,
    ): SupportResultDto {
        val session = auth.authenticate(initData)
        return paymentService.answer(session.user, requestId, request.answer)
    }

    @GetMapping("/admin")
    fun adminState(@RequestHeader(INIT_DATA_HEADER, required = false) initData: String?): Map<String, Any> {
        val session = auth.authenticate(initData)
        val isAdmin = paymentService.isAdmin(session.user)
        return mapOf(
            "admin" to isAdmin,
            "requests" to if (isAdmin) paymentService.adminQueue(session.user) else emptyList<AdminSupportDto>(),
        )
    }

    @PostMapping("/admin/support/{requestId}/refund")
    fun adminRefund(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable requestId: Long,
    ): SupportResultDto {
        val session = auth.authenticate(initData)
        return paymentService.adminRefund(session.user, requestId)
    }

    @PostMapping("/admin/support/{requestId}/reject")
    fun adminReject(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable requestId: Long,
        @RequestBody request: AdminDecisionRequest,
    ): SupportResultDto {
        val session = auth.authenticate(initData)
        return paymentService.adminReject(session.user, requestId, request.reason)
    }

    @PostMapping("/admin/support/{requestId}/ask")
    fun adminAsk(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @PathVariable requestId: Long,
        @RequestBody request: AdminDecisionRequest,
    ): SupportResultDto {
        val session = auth.authenticate(initData)
        return paymentService.adminAsk(session.user, requestId, request.reason)
    }

    @GetMapping("/rank")
    fun rank(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestParam chatId: Long,
        @RequestParam(defaultValue = "0") page: Int,
    ): RankDto {
        val session = auth.authenticate(initData)
        return groupService.rank(session.user, chatId, page)
    }

    @GetMapping("/raffle")
    fun raffle(
        @RequestHeader(INIT_DATA_HEADER, required = false) initData: String?,
        @RequestParam chatId: Long,
    ): RaffleDto {
        val session = auth.authenticate(initData)
        return groupService.raffle(session.user, chatId, session.telegram.firstName, session.telegram.username)
    }

    private fun requireOperation(value: String): String {
        val trimmed = value.trim()
        if (trimmed.length < 8 || trimmed.length > 128) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "operationId must be 8..128 characters")
        }
        return trimmed
    }

    private fun requireCard(value: String): String {
        val trimmed = value.trim()
        if (trimmed.isEmpty() || trimmed.length > 64) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "cardId is required")
        }
        return trimmed
    }

    private fun requireUuid(value: String): UUID =
        runCatching { UUID.fromString(value.trim()) }.getOrElse {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid identifier")
        }

    @ExceptionHandler(MiniAppAuthException::class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    fun unauthorized(error: MiniAppAuthException): Map<String, String> =
        mapOf("error" to "unauthorized", "message" to error.message.orEmpty())

    @ExceptionHandler(MiniAppForbiddenException::class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    fun forbidden(error: MiniAppForbiddenException): Map<String, String> =
        mapOf("error" to "forbidden", "message" to error.message.orEmpty())
}
