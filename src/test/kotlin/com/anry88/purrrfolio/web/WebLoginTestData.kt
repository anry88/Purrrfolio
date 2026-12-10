package com.anry88.purrrfolio.web

import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.OffsetDateTime

/** Builds a signed Telegram Login Widget payload for tests. */
internal object WebLoginTestData {

    const val BOT_TOKEN = "123456:web-login-test"

    fun params(
        id: Long = 7001,
        firstName: String = "Web",
        username: String = "webplayer",
        authDate: OffsetDateTime = OffsetDateTime.now(),
        extra: Map<String, String> = emptyMap(),
        botToken: String = BOT_TOKEN,
        breakHash: Boolean = false,
    ): Map<String, String> {
        val fields = linkedMapOf(
            "id" to id.toString(),
            "first_name" to firstName,
            "username" to username,
            "auth_date" to authDate.toEpochSecond().toString(),
        ).apply { putAll(extra) }
        val checkString = fields.toSortedMap().entries.joinToString("\n") { "${it.key}=${it.value}" }
        val hash = TelegramLoginWidget.hmacSha256Hex(TelegramLoginWidget.sha256(botToken), checkString)
        return fields + ("hash" to if (breakHash) hash.reversed() else hash)
    }

    fun sha256Hex(value: String): String =
        MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(StandardCharsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }
}
