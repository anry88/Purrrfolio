package com.anry88.purrrfolio.config

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "purrrfolio")
data class PurrrfolioProperties(
    val publicBaseUrl: String = "http://localhost:8080",
    val gameTimezone: String = "UTC",
    val telegram: TelegramProperties = TelegramProperties(),
    val economy: EconomyProperties = EconomyProperties(),
    val marketing: MarketingProperties = MarketingProperties(),
    val notifications: NotificationProperties = NotificationProperties(),
    val miniapp: MiniAppProperties = MiniAppProperties(),
    val web: WebProperties = WebProperties(),
)

data class MiniAppProperties(
    /** Master switch for the /app client and /api/miniapp surface. */
    val enabled: Boolean = true,
    /**
     * Local-only escape hatch: when non-zero, requests without valid initData are
     * authenticated as this Telegram user id. Keep 0 in production.
     */
    val devTelegramId: Long = 0,
    /** Reject initData older than this (Telegram recommends freshness checks). */
    val maxAuthAgeSeconds: Long = 86_400,
    /** Page size for Mini App lists; the marketplace keeps the bot's 5-per-page rule. */
    val pageSize: Int = 24,
) {
    init {
        require(maxAuthAgeSeconds in 60..604_800)
        require(pageSize in 5..100)
    }
}

data class WebProperties(
    /**
     * Master switch for the browser client at `/web`. Off until the browser
     * version is ready for a pilot: the bot and Mini App are unaffected.
     */
    val enabled: Boolean = false,
    /** Page size for browser lists; the marketplace keeps the bot's 5-per-page rule. */
    val pageSize: Int = 24,
    /** Login attempts per client address per minute. */
    val loginPerMinute: Int = 10,
    /** Mutations per browser session per minute. */
    val mutationsPerMinute: Int = 120,
) {
    init {
        require(pageSize in 5..100)
        require(loginPerMinute in 1..1_000)
        require(mutationsPerMinute in 1..10_000)
    }
}

data class NotificationProperties(
    val enabled: Boolean = true,
    val batchSize: Int = 100,
    val retryMinutes: Long = 5,
    val sendIntervalMs: Long = 250,
) {
    init {
        require(batchSize in 1..1000)
        require(retryMinutes > 0)
        require(sendIntervalMs in 50..10_000)
    }
}

data class TelegramProperties(
    val botToken: String = "",
    val webhookSecret: String = "",
    val botUsername: String = "PurrrfolioBot",
    val pollingEnabled: Boolean = false,
    val adminTgId: Long = 0,
    val paymentPayloadSecret: String = "",
)

data class EconomyProperties(
    val starterPacks: Int = 3,
    val referralBonusPacks: Int = 5,
    val referralMonthlyLimit: Int = 10,
    val freePackIntervalHours: Int = 23,
    val freeCardIntervalHours: Int = 3,
    val cardsPerPack: Int = 3,
    val starsPricing: StarsPricing = StarsPricing(),
)

data class StarsPricing(
    val onePack: Int = 5,
    val threePacks: Int = 12,
    val fivePacks: Int = 16,
    val tenPacks: Int = 25,
)

data class MarketingProperties(
    val adminToken: String = "",
    val tiktok: TiktokMarketingProperties = TiktokMarketingProperties(),
)

data class TiktokMarketingProperties(
    val clientKey: String = "",
    val clientSecret: String = "",
    val redirectUri: String = "",
    val scopes: String = "user.info.basic,video.upload,video.publish,video.list",
    val demoVideoUrl: String = "",
)
