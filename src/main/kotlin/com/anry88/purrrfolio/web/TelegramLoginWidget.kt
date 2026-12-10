package com.anry88.purrrfolio.web

import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.Instant
import java.time.OffsetDateTime
import java.time.ZoneOffset
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

/**
 * Telegram Login Widget verification.
 *
 * The widget signs its payload with `secret_key = SHA256(bot_token)` and
 * `hash = HMAC-SHA256(secret_key, data_check_string)`, where the data-check-string is
 * the sorted `key=value` list without `hash`. That is a different key derivation from
 * WebApp `initData` (`HMAC("WebAppData", bot_token)`), so the two must not share a
 * validator. Only the parsed profile and auth date leave this object; the raw payload
 * and bot token are never logged.
 */
object TelegramLoginWidget {

    data class Profile(
        val id: Long,
        val firstName: String,
        val lastName: String?,
        val username: String?,
    )

    sealed interface Result {
        data class Ok(val profile: Profile, val authDate: OffsetDateTime) : Result
        data class Invalid(val reason: String) : Result
    }

    fun verify(
        params: Map<String, String>,
        botToken: String,
        now: OffsetDateTime,
        maxAgeSeconds: Long = 300,
    ): Result {
        if (botToken.isBlank()) return Result.Invalid("bot token is not configured")

        val providedHash = params["hash"]?.lowercase() ?: return Result.Invalid("missing hash")
        val authDateSeconds = params["auth_date"]?.toLongOrNull()
            ?: return Result.Invalid("missing auth_date")
        val id = params["id"]?.toLongOrNull() ?: return Result.Invalid("missing id")
        if (id <= 0) return Result.Invalid("invalid id")

        val dataCheckString = params
            .filterKeys { it != "hash" }
            .toSortedMap()
            .entries
            .joinToString("\n") { (key, value) -> "$key=$value" }

        val expectedHash = hmacSha256Hex(sha256(botToken), dataCheckString)
        if (!MessageDigest.isEqual(
                expectedHash.toByteArray(StandardCharsets.UTF_8),
                providedHash.toByteArray(StandardCharsets.UTF_8),
            )
        ) {
            return Result.Invalid("hash mismatch")
        }

        val authDate = runCatching { Instant.ofEpochSecond(authDateSeconds).atOffset(ZoneOffset.UTC) }
            .getOrElse { return Result.Invalid("invalid auth_date") }
        if (authDate.isAfter(now.plusMinutes(5))) return Result.Invalid("auth_date is in the future")
        if (authDate.isBefore(now.minusSeconds(maxAgeSeconds))) return Result.Invalid("login expired")

        return Result.Ok(
            Profile(
                id = id,
                firstName = params["first_name"].orEmpty(),
                lastName = params["last_name"]?.takeIf { it.isNotBlank() },
                username = params["username"]?.takeIf { it.isNotBlank() },
            ),
            authDate,
        )
    }

    internal fun sha256(value: String): ByteArray =
        MessageDigest.getInstance("SHA-256").digest(value.toByteArray(StandardCharsets.UTF_8))

    internal fun hmacSha256Hex(key: ByteArray, message: String): String {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(key, "HmacSHA256"))
        return mac.doFinal(message.toByteArray(StandardCharsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }
    }
}
