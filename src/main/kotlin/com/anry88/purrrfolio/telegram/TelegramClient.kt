package com.anry88.purrrfolio.telegram

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.repository.UserRepository
import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.annotation.JsonProperty
import com.fasterxml.jackson.databind.ObjectMapper
import org.slf4j.LoggerFactory
import org.springframework.core.io.Resource
import org.springframework.http.MediaType
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.client.MultipartBodyBuilder
import org.springframework.stereotype.Component
import org.springframework.web.client.RestClient
import org.springframework.web.client.HttpClientErrorException

@Component
class TelegramClient(
    properties: PurrrfolioProperties,
    restClientBuilder: RestClient.Builder,
    private val objectMapper: ObjectMapper,
    private val userRepository: UserRepository,
) {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val botToken = properties.telegram.botToken
    private val restClient = restClientBuilder.baseUrl("https://api.telegram.org/bot$botToken/").build()

    fun isConfigured(): Boolean = botToken.isNotBlank()

    fun getMe(): TelegramBotIdentity? {
        if (!isConfigured()) {
            return null
        }
        return restClient.get()
            .uri("getMe")
            .retrieve()
            .body(TelegramApiResponse::class.java)
            ?.result
    }

    fun deleteWebhook(dropPendingUpdates: Boolean = true) {
        if (!isConfigured()) {
            return
        }
        restClient.post()
            .uri("deleteWebhook?drop_pending_updates=$dropPendingUpdates")
            .retrieve()
            .toBodilessEntity()
    }

    fun getUpdates(offset: Long, timeoutSeconds: Int = 25): List<TelegramUpdate> {
        if (!isConfigured()) {
            return emptyList()
        }
        return restClient.get()
            .uri("getUpdates?offset=$offset&timeout=$timeoutSeconds")
            .retrieve()
            .body(TelegramUpdatesResponse::class.java)
            ?.result
            .orEmpty()
    }

    fun sendMessage(
        chatId: Long,
        text: String,
        replyMarkup: TelegramReplyMarkup? = null,
        parseMode: String? = "Markdown",
    ) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping sendMessage")
            return
        }
        deliver(chatId) { restClient.post()
            .uri("sendMessage")
            .body(
                TelegramSendMessageRequest(
                    chatId = chatId,
                    text = text,
                    parseMode = parseMode,
                    replyMarkup = markupForChat(chatId, replyMarkup),
                ),
            )
            .retrieve()
            .toBodilessEntity() }
    }

    fun answerCallbackQuery(callbackQueryId: String) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping answerCallbackQuery")
            return
        }
        try {
            restClient.post()
                .uri("answerCallbackQuery")
                .body(mapOf("callback_query_id" to callbackQueryId))
                .retrieve()
                .toBodilessEntity()
        } catch (e: HttpClientErrorException.BadRequest) {
            // An expired acknowledgement cannot succeed on retry. The action can still run.
            if (!e.responseBodyAsString.contains("query is too old and response timeout expired or query ID is invalid", ignoreCase = true)) {
                throw e
            }
        }
    }

    fun answerInlineQuery(queryId: String, results: List<TelegramInlineQueryResult>) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping answerInlineQuery")
            return
        }
        restClient.post()
            .uri("answerInlineQuery")
            .body(TelegramAnswerInlineQueryRequest(queryId, results))
            .retrieve()
            .toBodilessEntity()
    }

    fun sendInvoice(
        chatId: Long,
        title: String,
        description: String,
        payload: String,
        currency: String = "XTR",
        prices: List<TelegramLabeledPrice>,
    ) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping sendInvoice")
            return
        }
        restClient.post()
            .uri("sendInvoice")
            .body(
                mapOf(
                    "chat_id" to chatId,
                    "title" to title,
                    "description" to description,
                    "payload" to payload,
                    "currency" to currency,
                    "prices" to prices,
                ),
            )
            .retrieve()
            .toBodilessEntity()
    }

    /**
     * Creates a Stars invoice link for `WebApp.openInvoice`. Mini Apps cannot receive
     * `sendInvoice` messages, so the link is the only supported payment surface.
     */
    fun createInvoiceLink(
        title: String,
        description: String,
        payload: String,
        currency: String = "XTR",
        prices: List<TelegramLabeledPrice>,
    ): String {
        if (!isConfigured()) error("Telegram bot token is not configured; refusing to create an invoice link")
        val body = restClient.post()
            .uri("createInvoiceLink")
            .body(
                mapOf(
                    "title" to title,
                    "description" to description,
                    "payload" to payload,
                    "currency" to currency,
                    "prices" to prices,
                ),
            )
            .retrieve()
            .body(Map::class.java)
        val link = body?.get("result") as? String
        check(!link.isNullOrBlank()) { "Telegram returned no invoice link" }
        return link
    }

    fun answerPreCheckoutQuery(preCheckoutQueryId: String, ok: Boolean, errorMessage: String? = null) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping answerPreCheckoutQuery")
            return
        }
        val body = mutableMapOf<String, Any>("pre_checkout_query_id" to preCheckoutQueryId, "ok" to ok)
        if (errorMessage != null) body["error_message"] = errorMessage
        restClient.post()
            .uri("answerPreCheckoutQuery")
            .body(body)
            .retrieve()
            .toBodilessEntity()
    }

    fun refundStarPayment(userId: Long, telegramChargeId: String) {
        if (!isConfigured()) {
            error("Telegram bot token is not configured; refusing to record a refund")
        }
        try {
            restClient.post()
                .uri("refundStarPayment")
                .body(mapOf("user_id" to userId, "telegram_payment_charge_id" to telegramChargeId))
                .retrieve()
                .toBodilessEntity()
        } catch (e: HttpClientErrorException.BadRequest) {
            // A retry after a network/process crash may reach Telegram after the
            // first refund succeeded but before local state was committed.
            if (!e.responseBodyAsString.contains("CHARGE_ALREADY_REFUNDED", ignoreCase = true)) throw e
            logger.warn("Telegram charge {} was already refunded; continuing local finalization", telegramChargeId)
        }
    }

    fun sendPhoto(chatId: Long, photoResource: Resource, caption: String? = null, replyMarkup: TelegramReplyMarkup? = null): TelegramMessage? {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping sendPhoto")
            return null
        }
        val bodyBuilder = MultipartBodyBuilder()
        bodyBuilder.part("chat_id", chatId)
        bodyBuilder.part("photo", photoResource)
        if (caption != null) {
            bodyBuilder.part("caption", caption)
            bodyBuilder.part("parse_mode", "Markdown")
        }
        val markup = markupForChat(chatId, replyMarkup)
        if (markup != null) {
            bodyBuilder.part("reply_markup", objectMapper.writeValueAsString(markup))
                .contentType(MediaType.APPLICATION_JSON)
        }

        try {
            return deliver(chatId) { restClient.post()
                .uri("sendPhoto")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(bodyBuilder.build())
                .retrieve()
                .body(TelegramMessageResponse::class.java)
                ?.takeIf { it.ok }
                ?.result }
        } catch (e: Exception) {
            logger.warn("Failed to send photo to chat {}", chatId, e)
            throw e
        }
    }

    fun editMessageMedia(chatId: Long, messageId: Long, media: Map<String, Any?>, replyMarkup: TelegramReplyMarkup? = null) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping editMessageMedia")
            return
        }
        try {
            restClient.post()
                .uri("editMessageMedia")
                .body(TelegramEditMessageMediaRequest(chatId, messageId, media, replyMarkup))
                .retrieve()
                .toBodilessEntity()
        } catch (e: Exception) {
            logger.warn("Failed to edit message media in chat {}", chatId, e)
            throw e
        }
    }

    /**
     * Menu button for private chats. Only an HTTPS URL is accepted by Telegram, so
     * callers must skip this when the deployment has no public HTTPS address.
     */
    fun setChatMenuButton(text: String, webAppUrl: String) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping setChatMenuButton")
            return
        }
        restClient.post()
            .uri("setChatMenuButton")
            .body(
                mapOf(
                    "menu_button" to mapOf(
                        "type" to "web_app",
                        "text" to text,
                        "web_app" to mapOf("url" to webAppUrl),
                    ),
                ),
            )
            .retrieve()
            .toBodilessEntity()
    }

    fun setMyCommands(commands: List<TelegramBotCommand>, scope: TelegramBotCommandScope) {
        if (!isConfigured()) return
        restClient.post()
            .uri("setMyCommands")
            .body(mapOf("commands" to commands, "scope" to scope))
            .retrieve()
            .toBodilessEntity()
    }

    /** Total member count of a chat (includes bots). Null when the call fails. */
    fun getChatMemberCount(chatId: Long): Int? {
        if (!isConfigured()) {
            return null
        }
        return try {
            restClient.get()
                .uri("getChatMemberCount?chat_id=$chatId")
                .retrieve()
                .body(TelegramChatMemberCountResponse::class.java)
                ?.takeIf { it.ok }
                ?.result
        } catch (e: Exception) {
            logger.warn("Failed to get member count for chat {}", chatId, e)
            null
        }
    }

    /** Single chat member with bot flag and membership status. Null when the call fails. */
    fun getChatMember(chatId: Long, userId: Long): TelegramChatMember? {
        if (!isConfigured()) {
            return null
        }
        return try {
            restClient.get()
                .uri("getChatMember?chat_id=$chatId&user_id=$userId")
                .retrieve()
                .body(TelegramChatMemberResponse::class.java)
                ?.takeIf { it.ok }
                ?.result
        } catch (e: Exception) {
            logger.warn("Failed to get chat member {} in chat {}", userId, chatId, e)
            null
        }
    }

    fun deleteMessage(chatId: Long, messageId: Long) {
        if (!isConfigured()) {
            logger.warn("Telegram bot token is not configured; skipping deleteMessage")
            return
        }
        try {
            restClient.post()
                .uri("deleteMessage")
                .body(mapOf("chat_id" to chatId, "message_id" to messageId))
                .retrieve()
                .toBodilessEntity()
        } catch (e: Exception) {
            logger.warn("Failed to delete message {} in chat {}", messageId, chatId, e)
            throw e
        }
    }

    private fun <T> deliver(chatId: Long, action: () -> T): T {
        if (chatId > 0 && userRepository.isTelegramBlocked(chatId)) {
            // Preserve marketplace compensation paths while avoiding another HTTP attempt.
            throw HttpClientErrorException.create(HttpStatus.FORBIDDEN, "Recipient unavailable",
                HttpHeaders.EMPTY, "chat_write_forbidden".toByteArray(), Charsets.UTF_8)
        }
        try {
            return action()
        } catch (error: Exception) {
            if (chatId > 0 && isUnreachableRecipient(error)) userRepository.markTelegramBlocked(chatId)
            throw error
        }
    }

    companion object {
        /** Telegram private chat IDs are positive; group/supergroup IDs are negative.
         * Inline messages keep their contextual actions. Ordinary group replies remove
         * the old persistent keyboard without emitting an extra service message.
         */
        fun markupForChat(chatId: Long, markup: TelegramReplyMarkup?): TelegramReplyMarkup? =
            if (chatId < 0 && markup?.inlineKeyboard == null) TelegramReplyMarkup(removeKeyboard = true) else markup

        fun retryAfterSeconds(error: Throwable): Long? = (error as? HttpClientErrorException)
            ?.takeIf { it.statusCode.value() == 429 }
            ?.responseBodyAsString
            ?.let { Regex("\"retry_after\"\\s*:\\s*(\\d+)").find(it)?.groupValues?.get(1)?.toLongOrNull() }

        /**
         * Telegram error descriptions that mean messages can never reach this recipient:
         * blocked/deleted bot, missing chat, deactivated user. Anything else (429, 5xx,
         * network failures) is transient and may succeed on retry.
         */
        private val UNREACHABLE_RECIPIENT_MARKERS = listOf(
            "bot was blocked by the user",
            "bot can't initiate conversation with a user",
            "chat not found",
            "chat_write_forbidden",
            "user is deactivated",
            "user_not_found",
            "peer_id_invalid",
        )

        /** True when [error] is a terminal 400/403 delivery failure for this recipient. */
        fun isUnreachableRecipient(error: Throwable): Boolean {
            val clientError = error as? HttpClientErrorException ?: return false
            val status = clientError.statusCode.value()
            if (status != 400 && status != 403) return false
            val body = clientError.responseBodyAsString.orEmpty()
            return UNREACHABLE_RECIPIENT_MARKERS.any { body.contains(it, ignoreCase = true) }
        }
    }
}

@JsonIgnoreProperties(ignoreUnknown = true)
data class TelegramApiResponse(
    val ok: Boolean = false,
    val result: TelegramBotIdentity? = null,
)

@JsonIgnoreProperties(ignoreUnknown = true)
data class TelegramUpdatesResponse(
    val ok: Boolean = false,
    val result: List<TelegramUpdate> = emptyList(),
)

@JsonIgnoreProperties(ignoreUnknown = true)
data class TelegramBotIdentity(
    val id: Long? = null,
    val username: String? = null,
    @JsonProperty("first_name")
    val firstName: String? = null,
    @JsonProperty("is_bot")
    val isBot: Boolean? = null,
    @JsonProperty("supports_inline_queries")
    val supportsInlineQueries: Boolean? = null,
)
