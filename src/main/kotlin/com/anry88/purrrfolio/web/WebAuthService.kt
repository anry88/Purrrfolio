package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.UserRepository
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.OffsetDateTime
import java.util.Base64
import java.util.UUID

/** Authenticated browser caller: the shared player plus the current session row. */
data class WebSessionContext(
    val user: User,
    val record: WebSessionRecord,
    val csrfToken: String,
)

data class WebLogin(
    val user: User,
    val token: String,
    val csrfToken: String,
    val created: Boolean,
)

class WebAuthException(message: String) : RuntimeException(message)

/** CSRF failures are a 403, not an authentication failure. */
class WebCsrfException(message: String) : RuntimeException(message)

/**
 * Browser sign-in and session handling.
 *
 * Both sign-in methods issue a session for an existing internal `users.id`.
 * The cookie carries a random token and the database stores only its SHA-256 hash.
 */
@Service
class WebAuthService(
    private val properties: PurrrfolioProperties,
    private val users: UserRepository,
    private val registration: PlayerRegistrationService,
    private val sessions: WebSessionRepository,
    private val metrics: GameMetrics,
) {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val random = SecureRandom()

    fun login(
        params: Map<String, String>,
        ref: String?,
        userAgent: String?,
        now: OffsetDateTime = OffsetDateTime.now(),
    ): WebLogin {
        requireEnabled()
        val valid = verifyTelegram(params, now)

        val existing = users.findByTelegramUserId(valid.id)
        if (existing != null) return newSession(existing, valid.firstName, valid.username, false, userAgent, now)

        val locale = GameLocale.fromTelegramLanguageCode(params["language_code"])
        val source = GameMetrics.normalizeRegistrationSource(webRegistrationSource(ref))
        val result = registration.registerIfMissing(valid.id, locale.code, source)
        if (result.created) metrics.registration(source)
        return newSession(result.user, valid.firstName, valid.username, result.created, userAgent, now)
    }

    internal fun verifyTelegram(params: Map<String, String>, now: OffsetDateTime = OffsetDateTime.now()) =
        when (val result = TelegramLoginWidget.verify(
            params = params,
            botToken = properties.telegram.botToken,
            now = now,
            maxAgeSeconds = LOGIN_MAX_AGE_SECONDS,
        )) {
            is TelegramLoginWidget.Result.Invalid -> {
                // Reason only: never the payload, hash or bot token.
                logger.info("Rejected browser login: {}", result.reason)
                metrics.webLogin(accepted = false)
                throw WebAuthException(result.reason)
            }

            is TelegramLoginWidget.Result.Ok -> result.profile
        }

    internal fun newSession(
        user: User,
        firstName: String,
        username: String?,
        created: Boolean,
        userAgent: String?,
        now: OffsetDateTime = OffsetDateTime.now(),
    ): WebLogin {
        val token = newToken()
        val csrfToken = csrfToken(token)
        sessions.create(
            userId = user.id,
            tokenHash = sha256Hex(token),
            csrfHash = sha256Hex(csrfToken),
            userAgentHash = sha256Hex(userAgent.orEmpty()),
            firstName = firstName,
            username = username,
            idleExpiresAt = now.plusDays(IDLE_DAYS),
            absoluteExpiresAt = now.plusDays(ABSOLUTE_DAYS),
        )
        metrics.webLogin(accepted = true)
        return WebLogin(user, token, csrfToken, created)
    }

    fun authenticate(rawToken: String?, now: OffsetDateTime = OffsetDateTime.now()): WebSessionContext {
        requireEnabled()
        if (rawToken.isNullOrBlank()) throw WebAuthException("missing session")
        val record = sessions.findActive(sha256Hex(rawToken), now)
            ?: throw WebAuthException("session expired")
        val user = users.findById(record.userId) ?: throw WebAuthException("player is gone")
        if (record.lastSeenAt.isBefore(now.minusSeconds(TOUCH_AFTER_SECONDS))) {
            sessions.touch(record.id, now, now.plusDays(IDLE_DAYS))
        }
        return WebSessionContext(user, record, csrfToken(rawToken))
    }

    fun logout(rawToken: String?, now: OffsetDateTime = OffsetDateTime.now()): Boolean {
        if (rawToken.isNullOrBlank()) return false
        val record = sessions.findActive(sha256Hex(rawToken), now) ?: return false
        return sessions.revoke(record.id, now)
    }

    fun logoutEverywhere(user: User, now: OffsetDateTime = OffsetDateTime.now()): Int =
        sessions.revokeAll(user.id, now)

    /**
     * Double-submit check. The header must equal the readable CSRF cookie and hash
     * to the value stored with the session, so a cross-site request that can set a
     * cookie still cannot produce the matching header/value pair.
     */
    fun requireCsrf(context: WebSessionContext, header: String?, cookie: String?) {
        if (header.isNullOrBlank() || cookie.isNullOrBlank()) throw WebCsrfException("missing csrf token")
        if (!MessageDigest.isEqual(
                header.toByteArray(StandardCharsets.UTF_8),
                cookie.toByteArray(StandardCharsets.UTF_8),
            )
        ) {
            throw WebCsrfException("csrf cookie mismatch")
        }
        if (!MessageDigest.isEqual(
                sha256Hex(header).toByteArray(StandardCharsets.UTF_8),
                context.record.csrfHash.toByteArray(StandardCharsets.UTF_8),
            )
        ) {
            throw WebCsrfException("csrf token mismatch")
        }
    }

    private fun requireEnabled() {
        if (!properties.web.enabled) throw WebAuthException("web client is disabled")
    }

    private fun newToken(): String {
        val bytes = ByteArray(32)
        random.nextBytes(bytes)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    internal fun csrfToken(rawToken: String): String =
        TelegramLoginWidget.hmacSha256Hex(
            TelegramLoginWidget.sha256(properties.telegram.botToken + CSRF_DERIVATION_LABEL),
            rawToken,
        )

    private fun sha256Hex(value: String): String =
        MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(StandardCharsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }

    companion object {
        const val COOKIE_NAME = "purrrfolio_web_session"
        const val CSRF_COOKIE_NAME = "purrrfolio_csrf"
        const val CSRF_HEADER = "X-CSRF-Token"
        const val IDLE_DAYS = 7L
        const val ABSOLUTE_DAYS = 30L
        const val LOGIN_MAX_AGE_SECONDS = 300L
        const val TOUCH_AFTER_SECONDS = 300L
        private const val CSRF_DERIVATION_LABEL = "|purrrfolio-web-csrf"
    }
}
