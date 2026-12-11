package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.config.MiniAppProperties
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.content
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.hamcrest.Matchers.containsString

/**
 * The shell is served from plain static resources; these tests keep the entry
 * point, the launch hint and the shipped files in sync.
 */
class MiniAppPageControllerTest {

    private val properties = PurrrfolioProperties(
        publicBaseUrl = "https://purrrfolio.example",
        telegram = TelegramProperties(botToken = "test", botUsername = "PurrrfolioBot"),
        miniapp = MiniAppProperties(enabled = true),
    )
    private val controller = MiniAppPageController(properties)

    @Test
    fun `the bare app path redirects to the static directory`() {
        val redirect = controller.app()

        assertThat(redirect.headers.location).hasToString("/app/")
    }

    @Test
    fun `redirect target resolves to the actual app shell`() {
        MockMvcBuilders.standaloneSetup(controller).build().perform(get("/app/"))
            .andExpect(status().isOk)
            .andExpect(content().string(containsString("app.js")))
    }

    @Test
    fun `disabled flag hides shell assets and API without blocking the bot`() {
        val gate = MiniAppClientGate(properties.copy(miniapp = MiniAppProperties(enabled = false)))
        for (path in listOf("/app", "/app/", "/app/index.html", "/api/miniapp/config")) {
            val response = MockHttpServletResponse()
            gate.doFilter(MockHttpServletRequest("GET", path), response, MockFilterChain())
            assertThat(response.status).describedAs(path).isEqualTo(404)
        }
        val bot = MockHttpServletResponse()
        gate.doFilter(MockHttpServletRequest("POST", "/bot"), bot, MockFilterChain())
        assertThat(bot.status).isEqualTo(200)
    }

    @Test
    fun `the public launch hint exposes only the bot username and flag`() {
        val launch = controller.launch()

        assertThat(launch).containsOnlyKeys("enabled", "botUsername")
        assertThat(launch["botUsername"]).isEqualTo("PurrrfolioBot")
        assertThat(launch["enabled"]).isEqualTo(true)
    }

    @Test
    fun `the shell assets ship on the classpath`() {
        for (file in listOf("index.html", "app.css", "app.js")) {
            val resource = javaClass.getResource("/static/app/$file")
            assertThat(resource).describedAs(file).isNotNull()
            assertThat(resource!!.readText()).isNotBlank()
        }
    }

    @Test
    fun `the shell does not embed a token and sends init data instead of a player id`() {
        val html = javaClass.getResource("/static/app/index.html")!!.readText()
        val js = javaClass.getResource("/static/app/app.js")!!.readText()

        for (text in listOf(html, js)) {
            assertThat(text).doesNotContain("bot_token")
            assertThat(text).doesNotContain("TELEGRAM_BOT_TOKEN")
            assertThat(text).doesNotContain("WEBHOOK_SECRET")
        }
        assertThat(js).contains("X-Telegram-Init-Data")
    }
}
