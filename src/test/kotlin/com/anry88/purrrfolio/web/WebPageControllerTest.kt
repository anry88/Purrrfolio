package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.catalog.CardCatalog
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.config.WebProperties
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.core.io.ClassPathResource
import org.springframework.http.HttpStatus
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse

class WebPageControllerTest {

    private fun properties(enabled: Boolean) = PurrrfolioProperties(
        telegram = TelegramProperties(botUsername = "PurrrfolioBot", botToken = "1234:test-token"),
        web = WebProperties(enabled = enabled),
    )

    @Test
    fun `disabled web client is hidden behind the flag`() {
        val controller = WebPageController(properties(enabled = false))

        assertThat(controller.web().statusCode).isEqualTo(HttpStatus.NOT_FOUND)
        assertThat(controller.shell().statusCode).isEqualTo(HttpStatus.NOT_FOUND)
        assertThat(controller.launch().statusCode).isEqualTo(HttpStatus.NOT_FOUND)
    }

    @Test
    fun `the shell itself is served as html`() {
        val response = WebPageController(properties(enabled = true)).shell()

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(requireNotNull(response.headers.contentType).toString())
            .isEqualTo("text/html;charset=UTF-8")
        assertThat(response.headers.cacheControl).isEqualTo("no-cache")
        val html = requireNotNull(response.body).inputStream.bufferedReader().use { it.readText() }
        assertThat(html).contains("web.js").contains("web.css")
    }

    @Test
    fun `shared preview serves public artwork and preserves the referral in its play link`() {
        val controller = WebSharedCardController(properties(enabled = true), CardCatalog(jacksonObjectMapper()))
        val response = controller.preview("sleepy", "ref_42", "en")

        assertThat(response.body).contains("og:image", "/assets/cards/sleepy.png", "/web/?ref=ref_42#/card/sleepy")
        assertThat(controller.preview("sleepy", "\"><script>", "en").body).doesNotContain("<script>", "?ref=")
    }

    @Test
    fun `enabled web client redirects to the shell`() {
        val response = WebPageController(properties(enabled = true)).web()

        assertThat(response.statusCode).isEqualTo(HttpStatus.FOUND)
        assertThat(response.headers.location).hasToString("/web/")
    }

    @Test
    fun `launch link preserves only supported language and source`() {
        val controller = WebPageController(properties(enabled = true))
        val request = MockHttpServletRequest().apply {
            setParameter("ref", "tg-games")
            setParameter("lang", "ru")
        }
        assertThat(controller.web(request).headers.location).hasToString("/web/?ref=tg-games&lang=ru")

        request.setParameter("lang", "ru&next=https://example.com")
        assertThat(controller.web(request).headers.location).hasToString("/web/?ref=tg-games")
    }

    @Test
    fun `launch exposes only public bootstrap values`() {
        val response = WebPageController(properties(enabled = true)).launch()

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        val body = requireNotNull(response.body)
        assertThat(body.keys)
            .containsExactlyInAnyOrder("enabled", "botUsername", "pageSize", "cardsPerPack", "botId")
        assertThat(body["enabled"]).isEqualTo(true)
        assertThat(body["botUsername"]).isEqualTo("PurrrfolioBot")
        assertThat(body["cardsPerPack"]).isEqualTo(3)
        assertThat(body["botId"]).isEqualTo(1234L)
        assertThat(body.values.map { it?.toString().orEmpty() }).noneMatch { it.contains("token", true) }
    }

    @Test
    fun `gate hides the shell and its api while disabled but leaves the bot alone`() {
        val gate = WebClientGate(properties(enabled = false))

        listOf("/web", "/web/", "/web/index.html", "/api/web", "/api/web/launch").forEach { path ->
            val response = MockHttpServletResponse()
            gate.doFilter(MockHttpServletRequest("GET", path), response, MockFilterChain())
            assertThat(response.status).describedAs(path).isEqualTo(404)
        }

        listOf("/bot", "/webhook").forEach { path ->
            val other = MockHttpServletResponse()
            gate.doFilter(MockHttpServletRequest("POST", path), other, MockFilterChain())
            assertThat(other.status).describedAs(path).isEqualTo(200)
        }
    }

    @Test
    fun `gate lets the shell through when enabled`() {
        val gate = WebClientGate(properties(enabled = true))

        val response = MockHttpServletResponse()
        gate.doFilter(MockHttpServletRequest("GET", "/web/index.html"), response, MockFilterChain())

        assertThat(response.status).isEqualTo(200)
    }

    @Test
    fun `shell assets ship without secrets or game rules`() {
        val index = ClassPathResource("static/web/index.html").inputStream.bufferedReader().use { it.readText() }
        val script = ClassPathResource("static/web/web.js").inputStream.bufferedReader().use { it.readText() }
        val styles = ClassPathResource("static/web/web.css").inputStream.bufferedReader().use { it.readText() }
        val text = index + script

        assertThat(text).doesNotContain("BOT_TOKEN")
        assertThat(text).doesNotContain("bot-token")
        assertThat(text).doesNotContain("webhook")
        assertThat(text).doesNotContain("initData")
        assertThat(index).contains("skip")
        assertThat(script).contains("/api/web/launch")
        assertThat(script).contains("/api/web/session")
        assertThat(script).contains("telegram-widget.js")
        assertThat(script).contains("Telegram.Login.auth").doesNotContain("/api/web/session/callback")
        assertThat(script).doesNotContain("localStorage.setItem(\"purrrfolio.csrf")
        assertThat(styles).contains(".card-grid").contains(".collection-grid")
    }
}
