package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.config.WebProperties
import com.anry88.purrrfolio.game.PlayerRegistrationResult
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.UserRepository
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.Mockito.`when`
import org.mockito.stubbing.Answer
import java.time.OffsetDateTime
import java.util.UUID

class WebAuthServiceTest {

    private data class CreatedSession(
        val userId: Long,
        val tokenHash: String,
        val csrfHash: String,
        val userAgentHash: String,
        val firstName: String,
        val username: String?,
        val idleExpiresAt: OffsetDateTime,
        val absoluteExpiresAt: OffsetDateTime,
    )

    private val created = mutableListOf<CreatedSession>()
    private var activeRecord: WebSessionRecord? = null

    private val sessions = mock(WebSessionRepository::class.java, Answer { invocation ->
        when (invocation.method.name) {
            "create" -> {
                val args = invocation.arguments
                created += CreatedSession(
                    userId = args[0] as Long,
                    tokenHash = args[1] as String,
                    csrfHash = args[2] as String,
                    userAgentHash = args[3] as String,
                    firstName = args[4] as String,
                    username = args[5] as String?,
                    idleExpiresAt = args[6] as OffsetDateTime,
                    absoluteExpiresAt = args[7] as OffsetDateTime,
                )
                UUID.randomUUID()
            }

            "findActive" -> activeRecord
            "revoke" -> true
            "revokeAll" -> 1
            "countActive" -> created.size
            else -> null
        }
    })
    private val users = mock(UserRepository::class.java)
    private val registration = mock(PlayerRegistrationService::class.java)
    private val metrics = mock(GameMetrics::class.java)
    private val now = OffsetDateTime.parse("2026-12-09T10:00:00Z")

    private fun service(enabled: Boolean = true) = WebAuthService(
        properties = PurrrfolioProperties(
            telegram = TelegramProperties(botToken = WebLoginTestData.BOT_TOKEN, botUsername = "PurrrfolioBot"),
            web = WebProperties(enabled = enabled),
        ),
        users = users,
        registration = registration,
        sessions = sessions,
        metrics = metrics,
    )

    private fun user(id: Long = 1, telegramId: Long = 7001) = User(
        id = id,
        telegramUserId = telegramId,
        language = "en",
        lastFreePackOpenedAt = null,
        lastFreeCardAt = null,
        craftPoints = 0,
        registrationSource = "direct",
        availablePacks = 1,
        createdAt = now,
        updatedAt = now,
    )

    private fun record(csrfHash: String) = WebSessionRecord(
        id = UUID.randomUUID(),
        userId = 1,
        tokenHash = "hash",
        csrfHash = csrfHash,
        firstName = "Web",
        username = "webplayer",
        lastSeenAt = now,
        idleExpiresAt = now.plusDays(7),
        absoluteExpiresAt = now.plusDays(30),
    )

    @Test
    fun `a new login registers the shared player and stores only hashes`() {
        val player = user()
        `when`(users.findByTelegramUserId(7001)).thenReturn(null)
        `when`(registration.registerIfMissing(7001, "en", "direct"))
            .thenReturn(PlayerRegistrationResult(player, created = true))

        val login = service().login(WebLoginTestData.params(authDate = now), ref = null, userAgent = "agent", now = now)

        assertThat(login.created).isTrue
        assertThat(login.user.id).isEqualTo(player.id)
        assertThat(login.token).hasSize(43)
        assertThat(login.csrfToken).isNotBlank.isNotEqualTo(login.token)

        val session = created.single()
        assertThat(session.tokenHash).hasSize(64).isNotEqualTo(login.token)
        assertThat(session.csrfHash).hasSize(64).isNotEqualTo(login.csrfToken)
        assertThat(session.idleExpiresAt).isEqualTo(now.plusDays(7))
        assertThat(session.absoluteExpiresAt).isEqualTo(now.plusDays(30))
        assertThat(session.firstName).isEqualTo("Web")
        assertThat(session.username).isEqualTo("webplayer")
    }

    @Test
    fun `an existing player is reused and never registered twice`() {
        `when`(users.findByTelegramUserId(7001)).thenReturn(user())

        val login = service().login(WebLoginTestData.params(authDate = now), ref = null, userAgent = null, now = now)

        assertThat(login.created).isFalse
        assertThat(login.user.id).isEqualTo(1)
        assertThat(created).hasSize(1)
    }

    @Test
    fun `a referral link keeps the bot referral source`() {
        `when`(users.findByTelegramUserId(7001)).thenReturn(null)
        `when`(registration.registerIfMissing(7001, "en", "ref_42"))
            .thenReturn(PlayerRegistrationResult(user(), created = true))

        service().login(WebLoginTestData.params(authDate = now), ref = "ref_42", userAgent = null, now = now)

        org.mockito.Mockito.verify(registration).registerIfMissing(7001, "en", "ref_42")
        org.mockito.Mockito.verify(metrics).registration("ref_42")
    }

    @Test
    fun `a forged or expired payload never creates a session`() {
        assertThatThrownBy {
            service().login(WebLoginTestData.params(authDate = now, breakHash = true), null, null, now)
        }.isInstanceOf(WebAuthException::class.java)
        assertThatThrownBy {
            service().login(WebLoginTestData.params(authDate = now.minusMinutes(10)), null, null, now)
        }.isInstanceOf(WebAuthException::class.java)

        assertThat(created).isEmpty()
    }

    @Test
    fun `the disabled flag rejects login and authentication`() {
        val disabled = service(enabled = false)

        assertThatThrownBy { disabled.login(WebLoginTestData.params(authDate = now), null, null, now) }
            .hasMessageContaining("disabled")
        assertThatThrownBy { disabled.authenticate("token", now) }
            .hasMessageContaining("disabled")
    }

    @Test
    fun `an active session authenticates and its csrf token is checked`() {
        val auth = service()
        val csrfToken = auth.csrfToken("raw-token")
        activeRecord = record(WebLoginTestData.sha256Hex(csrfToken))
        `when`(users.findById(1)).thenReturn(user())

        val context = auth.authenticate("raw-token", now)

        assertThat(context.user.id).isEqualTo(1)
        assertThat(context.csrfToken).isEqualTo(csrfToken)
        auth.requireCsrf(context, csrfToken, csrfToken)
        assertThatThrownBy { auth.requireCsrf(context, "wrong", "wrong") }
            .isInstanceOf(WebCsrfException::class.java)
        assertThatThrownBy { auth.requireCsrf(context, null, null) }
            .isInstanceOf(WebCsrfException::class.java)
        assertThatThrownBy { auth.requireCsrf(context, csrfToken, "another-cookie") }
            .isInstanceOf(WebCsrfException::class.java)
        assertThatThrownBy { auth.requireCsrf(context, "not-the-session-token", "not-the-session-token") }
            .isInstanceOf(WebCsrfException::class.java)
    }

    @Test
    fun `a missing or expired session is rejected`() {
        val auth = service()

        assertThatThrownBy { auth.authenticate(null, now) }.hasMessageContaining("missing session")
        activeRecord = null
        assertThatThrownBy { auth.authenticate("raw-token", now) }.hasMessageContaining("expired")
    }

    @Test
    fun `logout revokes the session row`() {
        `when`(users.findById(1)).thenReturn(user())
        activeRecord = record(WebLoginTestData.sha256Hex("csrf"))

        assertThat(service().logout("raw-token", now)).isTrue
        assertThat(service().logout(null, now)).isFalse
    }
}
