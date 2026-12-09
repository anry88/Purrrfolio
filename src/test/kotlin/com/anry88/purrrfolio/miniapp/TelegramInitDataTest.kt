package com.anry88.purrrfolio.miniapp

import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.kotlinModule
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.time.OffsetDateTime
import java.time.ZoneOffset
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

class TelegramInitDataTest {

    private val objectMapper = ObjectMapper().registerModule(kotlinModule())
    private val botToken = "123456:test-bot-token"
    private val now = OffsetDateTime.of(2026, 11, 13, 12, 0, 0, 0, ZoneOffset.UTC)

    @Test
    fun `valid init data yields the telegram profile and start parameter`() {
        val initData = initData(42, startParam = "ref_7", firstName = "Mira")

        val result = TelegramInitData.validate(initData, botToken, now, 86_400, objectMapper)

        assertThat(result).isInstanceOf(TelegramInitData.Result.Ok::class.java)
        val data = (result as TelegramInitData.Result.Ok).data
        assertThat(data.user.id).isEqualTo(42)
        assertThat(data.user.firstName).isEqualTo("Mira")
        assertThat(data.user.languageCode).isEqualTo("en")
        assertThat(data.startParam).isEqualTo("ref_7")
    }

    @Test
    fun `a tampered hash is rejected`() {
        val initData = initData(42).replace("hash=", "hash=dead")

        val result = TelegramInitData.validate(initData, botToken, now, 86_400, objectMapper)

        assertThat(result).isInstanceOf(TelegramInitData.Result.Invalid::class.java)
        assertThat((result as TelegramInitData.Result.Invalid).reason).isEqualTo("hash mismatch")
    }

    @Test
    fun `init data signed with another bot token is rejected`() {
        val initData = initData(42, token = "999:another-token")

        val result = TelegramInitData.validate(initData, botToken, now, 86_400, objectMapper)

        assertThat(result).isInstanceOf(TelegramInitData.Result.Invalid::class.java)
    }

    @Test
    fun `expired auth date is rejected`() {
        val initData = initData(42, authDate = now.minusDays(3))

        val result = TelegramInitData.validate(initData, botToken, now, 86_400, objectMapper)

        assertThat(result).isInstanceOf(TelegramInitData.Result.Invalid::class.java)
        assertThat((result as TelegramInitData.Result.Invalid).reason).isEqualTo("init data expired")
    }

    @Test
    fun `missing init data is rejected`() {
        assertThat(TelegramInitData.validate(null, botToken, now, 86_400, objectMapper))
            .isInstanceOf(TelegramInitData.Result.Invalid::class.java)
        assertThat(TelegramInitData.validate("", botToken, now, 86_400, objectMapper))
            .isInstanceOf(TelegramInitData.Result.Invalid::class.java)
    }

    @Test
    fun `missing hash is rejected before any field is trusted`() {
        val result = TelegramInitData.validate(
            "auth_date=${now.toEpochSecond()}&user=%7B%22id%22%3A42%7D",
            botToken,
            now,
            86_400,
            objectMapper,
        )

        assertThat(result).isInstanceOf(TelegramInitData.Result.Invalid::class.java)
        assertThat((result as TelegramInitData.Result.Invalid).reason).isEqualTo("missing hash")
    }

    @Test
    fun `a signature field is ignored when building the data check string`() {
        val base = initData(42)
        val withSignature = "$base&signature=ignored"

        val result = TelegramInitData.validate(withSignature, botToken, now, 86_400, objectMapper)

        assertThat(result).isInstanceOf(TelegramInitData.Result.Ok::class.java)
    }

    private fun initData(
        userId: Long,
        startParam: String? = null,
        firstName: String = "Tester",
        authDate: OffsetDateTime = now,
        token: String = botToken,
    ): String {
        val fields = linkedMapOf(
            "auth_date" to authDate.toEpochSecond().toString(),
            "query_id" to "AAH-test",
            "user" to """{"id":$userId,"first_name":"$firstName","language_code":"en"}""",
        )
        if (startParam != null) fields["start_param"] = startParam
        val dataCheckString = fields.toSortedMap().entries.joinToString("\n") { (key, value) -> "$key=$value" }
        val secret = hmac("WebAppData".toByteArray(StandardCharsets.UTF_8), token.toByteArray(StandardCharsets.UTF_8))
        val hash = hmac(secret, dataCheckString.toByteArray(StandardCharsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }
        return fields.entries.joinToString("&") { (key, value) ->
            "$key=" + URLEncoder.encode(value, StandardCharsets.UTF_8)
        } + "&hash=$hash"
    }

    private fun hmac(key: ByteArray, message: ByteArray): ByteArray {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(key, "HmacSHA256"))
        return mac.doFinal(message)
    }
}
