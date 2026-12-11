package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.game.GameService
import com.anry88.purrrfolio.game.StarsRefundService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.i18n.Messages
import com.anry88.purrrfolio.models.PaymentStatus
import com.anry88.purrrfolio.models.PaymentSupportStatus
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.PaymentRepository
import com.anry88.purrrfolio.repository.PaymentSupportRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.telegram.TelegramClient
import com.anry88.purrrfolio.telegram.TelegramLabeledPrice
import org.slf4j.LoggerFactory
import org.springframework.dao.DuplicateKeyException
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.client.HttpClientErrorException
import org.springframework.web.server.ResponseStatusException

class MiniAppForbiddenException(message: String) : RuntimeException(message)

/**
 * Telegram Stars shop and payment support for the Mini App.
 *
 * Purchases use the same signed payload and the same `StarsPurchaseService`
 * fulfilment as `/buy`; the Mini App only obtains an invoice link and hands it to
 * `WebApp.openInvoice`, so no second payment path exists.
 */
@Service
class MiniAppPaymentService(
    private val properties: PurrrfolioProperties,
    private val query: MiniAppQueryService,
    private val telegramClient: TelegramClient,
    private val payments: PaymentRepository,
    private val support: PaymentSupportRepository,
    private val refunds: StarsRefundService,
    private val users: UserRepository,
    private val packLedger: PackLedgerRepository,
    private val metrics: GameMetrics,
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    fun invoice(user: User, packs: Int): InvoiceDto {
        val telegramId = requireTelegramAccount(user)
        val stars = starsFor(packs)
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported pack bundle")
        val locale = query.locale(user)
        val payload = GameService.starsPayload(packs, stars, telegramId, paymentSecret())
        val link = try {
            telegramClient.createInvoiceLink(
                title = Messages.t("buy.invoiceTitle", locale, packs),
                description = Messages.t("buy.invoiceDesc", locale),
                payload = payload,
                currency = STARS_CURRENCY,
                prices = listOf(TelegramLabeledPrice(Messages.t("buy.invoiceTitle", locale, packs), stars)),
            )
        } catch (e: Exception) {
            logger.warn("Failed to create Mini App invoice link for user {}", user.id, e)
            throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not start the Telegram payment")
        }
        metrics.stars("invoice_sent", packs.toString())
        return InvoiceDto(packs = packs, stars = stars, invoiceLink = link)
    }

    /**
     * Sends the same signed Stars invoice to the player's private Telegram chat.
     *
     * A plain browser has no `WebApp.openInvoice`, so the browser client asks the bot
     * to deliver the invoice into the chat where Telegram can confirm it. Fulfilment
     * stays on `successful_payment` in `StarsPurchaseService`; there is no second
     * payment path and no client-side secret.
     */
    fun invoiceToChat(user: User, packs: Int): ChatInvoiceDto {
        val telegramId = requireTelegramAccount(user)
        val stars = starsFor(packs)
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported pack bundle")
        if (!telegramClient.isConfigured()) {
            throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "Telegram is not configured")
        }
        val locale = query.locale(user)
        val payload = GameService.starsPayload(packs, stars, telegramId, paymentSecret())
        try {
            telegramClient.sendInvoice(
                chatId = telegramId,
                title = Messages.t("buy.invoiceTitle", locale, packs),
                description = Messages.t("buy.invoiceDesc", locale),
                payload = payload,
                currency = STARS_CURRENCY,
                prices = listOf(TelegramLabeledPrice(Messages.t("buy.invoiceTitle", locale, packs), stars)),
            )
        } catch (e: Exception) {
            logger.warn("Failed to send the Stars invoice to the web player chat for user {}", user.id, e)
            throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not start the Telegram payment")
        }
        metrics.stars("invoice_sent", packs.toString())
        return ChatInvoiceDto(packs = packs, stars = stars)
    }

    fun requestRefund(user: User, paymentId: Long, reason: String): SupportResultDto {
        val payment = payments.findById(paymentId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found")
        if (payment.userId != user.id) throw ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found")
        if (payment.status != PaymentStatus.COMPLETED) {
            return SupportResultDto(status = "not_refundable")
        }
        val text = reason.trim().ifBlank { "Refund requested from the app" }.take(SUPPORT_TEXT_LIMIT)
        support.findByPaymentId(payment.id)?.let { existing ->
            return SupportResultDto(status = "already_submitted", requestId = existing.id)
        }
        val request = try {
            support.create(user.id, payment.id, text)
        } catch (_: DuplicateKeyException) {
            val concurrent = support.findByPaymentId(payment.id)
                ?: throw IllegalStateException("Support request uniqueness conflict without a row")
            return SupportResultDto(status = "already_submitted", requestId = concurrent.id)
        }
        notifyAdmin(
            "Запрос #${request.id} от ${user.telegramUserId}, платеж ${payment.id} " +
                "(${payment.stars} XTR, ${payment.packsGranted} наборов): $text",
            request.id,
        )
        return SupportResultDto(status = "submitted", requestId = request.id)
    }

    fun answer(user: User, requestId: Long, answer: String): SupportResultDto {
        val text = answer.trim().take(SUPPORT_TEXT_LIMIT)
        if (text.isBlank()) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Answer is required")
        val request = support.findById(requestId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found")
        if (request.userId != user.id) throw ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found")
        if (!support.submitUserAnswer(requestId, user.id, text)) {
            return SupportResultDto(status = "not_found", requestId = requestId)
        }
        notifyAdmin("Ответ по запросу #$requestId от ${user.telegramUserId}: $text", requestId)
        return SupportResultDto(status = "answered", requestId = requestId)
    }

    // ---- Administrator section (/refund, /reject, /ask) ----

    fun adminQueue(actor: User): List<AdminSupportDto> {
        requireAdmin(actor)
        return support.findOpen(ADMIN_QUEUE_LIMIT).mapNotNull { request ->
            val payment = payments.findById(request.paymentId) ?: return@mapNotNull null
            AdminSupportDto(
                requestId = request.id,
                paymentId = payment.id,
                telegramUserId = request.userId.let { users.findById(it)?.telegramUserId ?: 0 },
                packs = payment.packsGranted,
                stars = payment.stars,
                reason = request.reason,
                status = request.status.name.lowercase(),
                adminMessage = request.adminMessage,
                createdAt = request.createdAt,
            )
        }
    }

    fun adminRefund(actor: User, requestId: Long): SupportResultDto {
        requireAdmin(actor)
        val request = support.findById(requestId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found")
        val payment = payments.findById(request.paymentId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found")
        val owner = users.findById(request.userId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found")
        val telegramId = requireTelegramAccount(owner)
        if (payment.userId != request.userId) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Request and payment do not match")
        }
        if (payment.status == PaymentStatus.REFUNDED || request.status == PaymentSupportStatus.REFUNDED) {
            notifyRefunded(owner, requestId)
            return SupportResultDto(status = "already_refunded", requestId = requestId)
        }
        val mayProcess = when (request.status) {
            PaymentSupportStatus.PENDING, PaymentSupportStatus.INFO -> support.claimForRefund(requestId)
            PaymentSupportStatus.PROCESSING -> true
            PaymentSupportStatus.REFUNDED, PaymentSupportStatus.REJECTED -> false
        }
        if (payment.status != PaymentStatus.COMPLETED || !mayProcess) {
            return SupportResultDto(status = "already_processing", requestId = requestId)
        }
        try {
            telegramClient.refundStarPayment(telegramId, payment.telegramPaymentId)
        } catch (e: Exception) {
            support.resetAfterRefundFailure(requestId, "Telegram refund failed")
            logger.error("Telegram Stars refund failed for Mini App request {}", requestId, e)
            if (e is HttpClientErrorException && e.statusCode.is4xxClientError &&
                e.statusCode.value() != 429
            ) {
                return SupportResultDto(status = "telegram_rejected", requestId = requestId)
            }
            throw e
        }
        refunds.finalizeRefund(requestId, payment)
        notifyRefunded(owner, requestId)
        return SupportResultDto(status = "refunded", requestId = requestId)
    }

    fun adminReject(actor: User, requestId: Long, reason: String): SupportResultDto {
        requireAdmin(actor)
        val text = reason.trim().take(SUPPORT_TEXT_LIMIT)
        if (text.isBlank()) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Reason is required")
        val request = support.findById(requestId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found")
        val owner = users.findById(request.userId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found")
        if (request.status == PaymentSupportStatus.REJECTED) {
            notifyRejected(owner, requestId, request.adminMessage ?: text)
            return SupportResultDto(status = "already_rejected", requestId = requestId)
        }
        if (!support.resolvePending(requestId, PaymentSupportStatus.REJECTED, text)) {
            return SupportResultDto(status = "not_found", requestId = requestId)
        }
        notifyRejected(owner, requestId, text)
        return SupportResultDto(status = "rejected", requestId = requestId)
    }

    fun adminAsk(actor: User, requestId: Long, question: String): SupportResultDto {
        requireAdmin(actor)
        val text = question.trim().take(SUPPORT_TEXT_LIMIT)
        if (text.isBlank()) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Question is required")
        val request = support.findById(requestId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found")
        val owner = users.findById(request.userId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found")
        if (!support.resolvePending(requestId, PaymentSupportStatus.INFO, text)) {
            return SupportResultDto(status = "not_found", requestId = requestId)
        }
        val locale = query.locale(owner)
        telegramClient.sendMessage(
            requireTelegramAccount(owner),
            Messages.t("paysupport.ask", locale, requestId, text, requestId),
            parseMode = null,
        )
        return SupportResultDto(status = "asked", requestId = requestId)
    }

    fun isAdmin(user: User): Boolean =
        properties.telegram.adminTgId != 0L && user.telegramUserId == properties.telegram.adminTgId

    private fun requireTelegramAccount(user: User): Long = user.telegramUserId
        ?: throw ResponseStatusException(HttpStatus.FORBIDDEN, "Connect Telegram to use Stars")

    private fun requireAdmin(user: User) {
        if (!isAdmin(user)) throw MiniAppForbiddenException("Administrator access required")
    }

    private fun starsFor(packs: Int): Int? = with(properties.economy.starsPricing) {
        when (packs) {
            1 -> onePack
            3 -> threePacks
            5 -> fivePacks
            10 -> tenPacks
            else -> null
        }
    }

    private fun paymentSecret(): String =
        properties.telegram.paymentPayloadSecret.ifBlank { properties.telegram.webhookSecret }

    private fun notifyAdmin(text: String, requestId: Long) {
        if (properties.telegram.adminTgId == 0L) return
        runCatching {
            telegramClient.sendMessage(
                properties.telegram.adminTgId,
                "$text\n/refund $requestId — одобрить возврат\n" +
                    "/reject $requestId <причина> — отклонить\n" +
                    "/ask $requestId <вопрос> — запросить информацию",
                parseMode = null,
            )
        }.onFailure { logger.warn("Failed to notify administrator about support request {}", requestId, it) }
    }

    private fun notifyRefunded(user: User, requestId: Long) {
        runCatching {
            telegramClient.sendMessage(
                requireTelegramAccount(user),
                Messages.t("paysupport.refunded", query.locale(user), requestId),
                parseMode = null,
            )
        }
    }

    private fun notifyRejected(user: User, requestId: Long, reason: String) {
        runCatching {
            telegramClient.sendMessage(
                requireTelegramAccount(user),
                Messages.t("paysupport.rejected", query.locale(user), requestId, reason),
                parseMode = null,
            )
        }
    }

    companion object {
        const val STARS_CURRENCY = "XTR"
        const val SUPPORT_TEXT_LIMIT = 1000
        const val ADMIN_QUEUE_LIMIT = 50
    }
}
