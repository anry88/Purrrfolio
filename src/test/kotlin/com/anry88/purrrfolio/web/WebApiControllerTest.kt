package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.config.WebProperties
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.miniapp.MiniAppGameService
import com.anry88.purrrfolio.miniapp.MiniAppQueryService
import com.anry88.purrrfolio.miniapp.PackOpenDto
import com.anry88.purrrfolio.miniapp.ProfileDto
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.UserRepository
import jakarta.servlet.http.Cookie
import org.hamcrest.Matchers.containsString
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.stubbing.Answer
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.header
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import java.time.OffsetDateTime
import java.util.UUID

class WebApiControllerTest {

    private var activeRecord: WebSessionRecord? = null
    private val sessions = mock(WebSessionRepository::class.java, Answer { invocation ->
        when (invocation.method.name) {
            "create" -> UUID.randomUUID()
            "findActive" -> activeRecord
            "revoke" -> true
            else -> null
        }
    })
    private val users = mock(UserRepository::class.java)
    private val query = mock(MiniAppQueryService::class.java)
    private val game = mock(MiniAppGameService::class.java)

    private val properties = PurrrfolioProperties(
        publicBaseUrl = "https://purrrfolio.example",
        telegram = TelegramProperties(botToken = WebLoginTestData.BOT_TOKEN, botUsername = "PurrrfolioBot"),
        web = WebProperties(enabled = true),
    )
    private val auth = WebAuthService(
        properties = properties,
        users = users,
        registration = mock(PlayerRegistrationService::class.java),
        sessions = sessions,
        metrics = mock(GameMetrics::class.java),
    )
    private val mvc: MockMvc = MockMvcBuilders
        .standaloneSetup(WebApiController(properties, auth, WebRateLimiter(), query, game))
        .build()

    private val user = User(
        id = 1,
        telegramUserId = 7001,
        language = "en",
        lastFreePackOpenedAt = null,
        lastFreeCardAt = null,
        craftPoints = 0,
        registrationSource = "direct",
        availablePacks = 3,
        createdAt = OffsetDateTime.now(),
        updatedAt = OffsetDateTime.now(),
    )
    private val rawToken = "raw-session-token"
    private val csrf = auth.csrfToken(rawToken)

    private fun givenSession() {
        `when`(users.findById(1)).thenReturn(user)
        activeRecord = WebSessionRecord(
            id = UUID.randomUUID(),
            userId = 1,
            tokenHash = WebLoginTestData.sha256Hex(rawToken),
            csrfHash = WebLoginTestData.sha256Hex(csrf),
            firstName = "Web",
            username = "webplayer",
            lastSeenAt = OffsetDateTime.now(),
            idleExpiresAt = OffsetDateTime.now().plusDays(7),
            absoluteExpiresAt = OffsetDateTime.now().plusDays(30),
        )
    }

    @Test
    fun `session without a cookie is unauthorized`() {
        mvc.perform(get("/api/web/session"))
            .andExpect(status().isUnauthorized)
    }

    @Test
    fun `session returns the profile and its csrf token`() {
        givenSession()
        `when`(query.profile(user, "Web", "webplayer"))
            .thenReturn(mock(ProfileDto::class.java))

        mvc.perform(get("/api/web/session").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.csrfToken").value(csrf))
    }

    @Test
    fun `login from an untrusted origin is refused`() {
        mvc.perform(
            post("/api/web/session")
                .header("Origin", "https://evil.example")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("id", "7001"),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `the telegram widget gets a secure http-only cookie`() {
        val player = user
        `when`(users.findByTelegramUserId(7001)).thenReturn(player)
        val signed = WebLoginTestData.params(id = 7001, firstName = "Web", username = "webplayer")
        val request = post("/api/web/session")
            .header("Origin", "https://oauth.telegram.org")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        signed.forEach { (key, value) -> request.param(key, value) }
        mvc.perform(request)
            .andExpect(status().isSeeOther)
            .andExpect(header().string("Location", "/web/#/home"))
            .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
            .andExpect(header().string("Set-Cookie", containsString("Secure")))
            .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")))
    }

    @Test
    fun `mutations need the csrf header`() {
        givenSession()

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://purrrfolio.example")
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `mutations from another origin are refused`() {
        givenSession()

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://evil.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `pack opening passes a web-prefixed operation id to the shared service`() {
        givenSession()
        `when`(game.openPack(user, "web:operation-1234")).thenReturn(PackOpenDto(status = "opened"))

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isOk)

        verify(game).openPack(user, "web:operation-1234")
    }

    @Test
    fun `logout clears the session cookie`() {
        givenSession()

        mvc.perform(
            delete("/api/web/session")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf)),
        )
            .andExpect(status().isNoContent)
            .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")))
    }

    @Test
    fun `admin and group routes do not exist on the web surface`() {
        givenSession()

        mvc.perform(
            get("/api/web/admin/queue").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)),
        ).andExpect(status().isNotFound)
        mvc.perform(
            get("/api/web/rank").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)),
        ).andExpect(status().isNotFound)
    }
}
