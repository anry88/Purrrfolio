package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.UserRepository
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

@Service
class WebPasswordService(
    private val properties: PurrrfolioProperties,
    private val passwords: WebPasswordRepository,
    private val users: UserRepository,
    private val registration: PlayerRegistrationService,
    private val auth: WebAuthService,
    private val metrics: GameMetrics,
    transactionManager: PlatformTransactionManager,
) {
    private val random = SecureRandom()
    private val transactions = TransactionTemplate(transactionManager)

    fun signUp(login: String, password: String, language: String?, ref: String?, userAgent: String?): WebLogin {
        requireEnabled()
        if (password.length !in PASSWORD_LENGTH) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid password length")
        val locale = GameLocale.fromCode(language ?: "en")
        // Password signups can count towards campaigns, but never towards Telegram referrals.
        val source = GameMetrics.normalizeRegistrationSource(webRegistrationSource(ref)?.takeUnless(PLAYER_REFERRAL::matches))
        val salt = ByteArray(16).also(random::nextBytes)
        val hash = derive(password, salt, ITERATIONS)
        val session = checkNotNull(transactions.execute {
            val user = registration.registerBrowserPlayer(locale.code, source)
            if (!passwords.create(login, WebPasswordAccount(user.id, salt, hash, ITERATIONS))) {
                throw ResponseStatusException(HttpStatus.CONFLICT, "could not register this account")
            }
            auth.newSession(user, login, null, true, userAgent)
        })
        metrics.registration(source)
        return session
    }

    fun signIn(login: String, password: String, userAgent: String?): WebLogin {
        requireEnabled()
        if (password.length !in PASSWORD_LENGTH) throw WebAuthException("invalid credentials")
        val account = passwords.find(login)
        val actual = derive(password, account?.salt ?: DUMMY_SALT, account?.iterations ?: ITERATIONS)
        val matches = MessageDigest.isEqual(actual, account?.hash ?: DUMMY_HASH)
        val user = if (matches && account != null) users.findById(account.userId) else null
        if (user == null) {
            metrics.webLogin(accepted = false)
            throw WebAuthException("invalid credentials")
        }
        return auth.newSession(user, login, null, false, userAgent)
    }

    private fun requireEnabled() {
        if (!properties.web.enabled) throw WebAuthException("web client is disabled")
    }

    private fun derive(password: String, salt: ByteArray, iterations: Int): ByteArray {
        val chars = password.toCharArray()
        val spec = PBEKeySpec(chars, salt, iterations, 256)
        chars.fill('\u0000')
        return try {
            SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        } finally {
            spec.clearPassword()
        }
    }

    private companion object {
        val PLAYER_REFERRAL = Regex("ref_[0-9]+")
        val PASSWORD_LENGTH = 8..128
        const val ITERATIONS = 600_000
        val DUMMY_SALT = ByteArray(16)
        val DUMMY_HASH = ByteArray(32)
    }
}
