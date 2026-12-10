package com.anry88.purrrfolio.web

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.time.OffsetDateTime

class TelegramLoginWidgetTest {

    private val now = OffsetDateTime.parse("2026-12-09T10:00:00Z")

    @Test
    fun `a correctly signed payload returns the profile`() {
        val params = WebLoginTestData.params(authDate = now)

        val result = TelegramLoginWidget.verify(params, WebLoginTestData.BOT_TOKEN, now)

        assertThat(result).isInstanceOf(TelegramLoginWidget.Result.Ok::class.java)
        val profile = (result as TelegramLoginWidget.Result.Ok).profile
        assertThat(profile.id).isEqualTo(7001)
        assertThat(profile.firstName).isEqualTo("Web")
        assertThat(profile.username).isEqualTo("webplayer")
    }

    @Test
    fun `a tampered payload is rejected`() {
        val params = WebLoginTestData.params(authDate = now, breakHash = true)

        val result = TelegramLoginWidget.verify(params, WebLoginTestData.BOT_TOKEN, now)

        assertThat((result as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("hash mismatch")
    }

    @Test
    fun `a signature from another bot is rejected`() {
        val params = WebLoginTestData.params(authDate = now, botToken = "999:other-bot")

        val result = TelegramLoginWidget.verify(params, WebLoginTestData.BOT_TOKEN, now)

        assertThat((result as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("hash mismatch")
    }

    @Test
    fun `an old login is rejected`() {
        val params = WebLoginTestData.params(authDate = now.minusMinutes(10))

        val result = TelegramLoginWidget.verify(params, WebLoginTestData.BOT_TOKEN, now, maxAgeSeconds = 300)

        assertThat((result as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("login expired")
    }

    @Test
    fun `a future auth date is rejected`() {
        val params = WebLoginTestData.params(authDate = now.plusMinutes(10))

        val result = TelegramLoginWidget.verify(params, WebLoginTestData.BOT_TOKEN, now)

        assertThat((result as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("auth_date is in the future")
    }

    @Test
    fun `a missing hash or id is rejected before any crypto work`() {
        val withoutHash = WebLoginTestData.params(authDate = now) - "hash"
        val withoutId = WebLoginTestData.params(authDate = now) - "id"

        assertThat((TelegramLoginWidget.verify(withoutHash, WebLoginTestData.BOT_TOKEN, now)
            as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("missing hash")
        assertThat((TelegramLoginWidget.verify(withoutId, WebLoginTestData.BOT_TOKEN, now)
            as TelegramLoginWidget.Result.Invalid).reason).isEqualTo("missing id")
    }
}
