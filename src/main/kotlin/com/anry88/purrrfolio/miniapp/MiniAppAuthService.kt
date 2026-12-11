package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.UserRepository
import com.fasterxml.jackson.databind.ObjectMapper
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.OffsetDateTime

/** Authenticated Mini App caller: the existing bot player plus Telegram profile data. */
data class MiniAppSession(
    val user: User,
    val telegram: TelegramInitData.TelegramUser,
    val created: Boolean,
)

class MiniAppAuthException(message: String) : RuntimeException(message)

/**
 * Resolves the current Mini App player from the `initData` supplied by Telegram.
 *
 * Identity is the existing `users.telegram_user_id`, so the Mini App and the bot
 * always share one profile, inventory, XP and pack ledger. A first launch creates
 * the player with the same starter packs and referral rules as `/start`; the
 * Mini App `start_param` is used as the registration source.
 */
@Service
class MiniAppAuthService(
    private val properties: PurrrfolioProperties,
    private val userRepository: UserRepository,
    private val playerRegistrationService: PlayerRegistrationService,
    private val objectMapper: ObjectMapper,
    private val metrics: GameMetrics,
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    fun authenticate(initData: String?, now: OffsetDateTime = OffsetDateTime.now()): MiniAppSession {
        val config = properties.miniapp
        if (!config.enabled) throw MiniAppAuthException("Mini App is disabled")

        if (initData.isNullOrBlank() && config.devTelegramId != 0L) {
            val user = userRepository.findByTelegramUserId(config.devTelegramId)
                ?: playerRegistrationService.registerIfMissing(config.devTelegramId, GameLocale.EN.code, "direct").user
            return MiniAppSession(user, devProfile(user), created = false)
        }

        return when (val result = TelegramInitData.validate(
            initData = initData,
            botToken = properties.telegram.botToken,
            now = now,
            maxAgeSeconds = config.maxAuthAgeSeconds,
            objectMapper = objectMapper,
        )) {
            is TelegramInitData.Result.Invalid -> {
                // Only the reason is logged; never the payload or hash.
                logger.info("Rejected Mini App auth: {}", result.reason)
                throw MiniAppAuthException(result.reason)
            }

            is TelegramInitData.Result.Ok -> {
                val telegram = result.data.user
                val existing = userRepository.findByTelegramUserId(telegram.id)
                if (existing != null) return MiniAppSession(existing, telegram, created = false)

                val locale = GameLocale.fromTelegramLanguageCode(telegram.languageCode)
                val source = GameMetrics.normalizeRegistrationSource(result.data.startParam)
                val registration = playerRegistrationService.registerIfMissing(telegram.id, locale.code, source)
                if (registration.created) metrics.registration(source)
                MiniAppSession(registration.user, telegram, created = registration.created)
            }
        }
    }

    private fun devProfile(user: User) = TelegramInitData.TelegramUser(
        id = requireNotNull(user.telegramUserId),
        firstName = "Dev",
        lastName = null,
        username = null,
        languageCode = user.language,
        isPremium = false,
    )
}
