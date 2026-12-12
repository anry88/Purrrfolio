package com.anry88.purrrfolio.miniapp

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.databind.ObjectMapper
import java.net.URLDecoder
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.Instant
import java.time.OffsetDateTime
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

/**
 * Telegram WebApp `initData` validation.
 *
 * Implements https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app:
 * the secret key is HMAC-SHA256("WebAppData", bot token) and the payload hash is
 * HMAC-SHA256(secret key, data-check-string). Signature verification happens before
 * any field is trusted, and `auth_date` freshness is enforced by the caller.
 *
 * No raw initData or bot token is ever logged; callers only receive the parsed
 * Telegram user and start parameter.
 */
object TelegramInitData {

    data class TelegramUser(
        val id: Long,
        val firstName: String,
        val lastName: String?,
        val username: String?,
        val languageCode: String?,
        val isPremium: Boolean,
    )

    data class Validated(
        val user: TelegramUser,
        val authDate: OffsetDateTime,
        val startParam: String?,
        val queryId: String?,
    )

    sealed interface Result {
        data class Ok(val data: Validated) : Result
        data class Invalid(val reason: String) : Result
    }

    fun validate(
        initData: String?,
        botToken: String,
        now: OffsetDateTime,
        maxAgeSeconds: Long,
        objectMapper: ObjectMapper,
    ): Result {
        if (initData.isNullOrBlank()) return Result.Invalid("missing init data")
        if (botToken.isBlank()) return Result.Invalid("bot token is not configured")

        val pairs = runCatching { parse(initData) }.getOrElse { return Result.Invalid("malformed init data") }
        val providedHash = pairs["hash"]?.firstOrNull() ?: return Result.Invalid("missing hash")
        val authDateSeconds = pairs["auth_date"]?.firstOrNull()?.toLongOrNull()
            ?: return Result.Invalid("missing auth_date")
        val userJson = pairs["user"]?.firstOrNull() ?: return Result.Invalid("missing user")

        // Bot-token HMAC covers signature too. Only third-party Ed25519 verification omits it.
        val dataCheckString = pairs
            .filterKeys { it != "hash" }
            .toSortedMap()
            .entries
            .joinToString("\n") { (key, values) -> "$key=${values.first()}" }

        val expectedHash = hmacSha256(webAppSecret(botToken), dataCheckString)
        if (!constantTimeEquals(expectedHash, providedHash.lowercase())) {
            return Result.Invalid("hash mismatch")
        }

        val authDate = runCatching { Instant.ofEpochSecond(authDateSeconds).atOffset(java.time.ZoneOffset.UTC) }
            .getOrElse { return Result.Invalid("invalid auth_date") }
        if (authDate.isAfter(now.plusMinutes(5))) return Result.Invalid("auth_date is in the future")
        if (authDate.isBefore(now.minusSeconds(maxAgeSeconds))) return Result.Invalid("init data expired")

        val user = runCatching { objectMapper.readValue(userJson, TelegramWebAppUser::class.java) }
            .getOrElse { return Result.Invalid("malformed user") }
        if (user.id <= 0) return Result.Invalid("invalid user id")

        return Result.Ok(
            Validated(
                user = TelegramUser(
                    id = user.id,
                    firstName = user.first_name.orEmpty(),
                    lastName = user.last_name,
                    username = user.username,
                    languageCode = user.language_code,
                    isPremium = user.is_premium ?: false,
                ),
                authDate = authDate,
                startParam = pairs["start_param"]?.firstOrNull()?.takeIf { it.isNotBlank() },
                queryId = pairs["query_id"]?.firstOrNull(),
            ),
        )
    }
    /** Telegram may send the same key more than once; keep every value in order. */
    private fun parse(initData: String): Map<String, List<String>> {
        val result = LinkedHashMap<String, MutableList<String>>()
        initData.split('&').filter { it.isNotEmpty() }.forEach { chunk ->
            val index = chunk.indexOf('=')
            val rawKey = if (index >= 0) chunk.substring(0, index) else chunk
            val rawValue = if (index >= 0) chunk.substring(index + 1) else ""
            val key = URLDecoder.decode(rawKey, StandardCharsets.UTF_8)
            val value = URLDecoder.decode(rawValue, StandardCharsets.UTF_8)
            result.getOrPut(key) { mutableListOf() }.add(value)
        }
        return result
    }

    private fun webAppSecret(botToken: String): ByteArray =
        hmacSha256Bytes("WebAppData".toByteArray(StandardCharsets.UTF_8), botToken)

    private fun hmacSha256(key: ByteArray, message: String): String =
        hmacSha256Bytes(key, message).joinToString("") { "%02x".format(it.toInt() and 0xff) }

    private fun hmacSha256Bytes(key: ByteArray, message: String): ByteArray {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(key, "HmacSHA256"))
        return mac.doFinal(message.toByteArray(StandardCharsets.UTF_8))
    }

    private fun constantTimeEquals(expectedHex: String, actualHex: String): Boolean =
        MessageDigest.isEqual(
            expectedHex.toByteArray(StandardCharsets.UTF_8),
            actualHex.toByteArray(StandardCharsets.UTF_8),
        )

}

/** Jackson DTO for the `user` field; snake_case matches Telegram's payload. */
@JsonIgnoreProperties(ignoreUnknown = true)
internal data class TelegramWebAppUser(
    val id: Long = 0,
    val first_name: String? = null,
    val last_name: String? = null,
    val username: String? = null,
    val language_code: String? = null,
    val is_premium: Boolean? = null,
)
