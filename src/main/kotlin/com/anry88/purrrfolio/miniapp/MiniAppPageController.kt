package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.telegram.TelegramClient
import org.slf4j.LoggerFactory
import org.springframework.boot.context.event.ApplicationReadyEvent
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.servlet.view.RedirectView

/**
 * Entry point for the Mini App.
 *
 * The bot menu button points at `/app`. Static files live in
 * `src/main/resources/static/app/`, so no build step is required. Telegram only
 * accepts HTTPS Mini App URLs; on local HTTP the button is not registered and the
 * documented launch route is a reverse proxy or a tunnel.
 */
@RestController
class MiniAppPageController(private val properties: PurrrfolioProperties) {

    @GetMapping("/app")
    fun app(): RedirectView = RedirectView("/app/", true)

    @GetMapping("/api/miniapp/launch")
    fun launch(): Map<String, Any> = mapOf(
        "enabled" to properties.miniapp.enabled,
        "botUsername" to properties.telegram.botUsername,
    )
}

@Component
class MiniAppMenuRegistrar(
    private val properties: PurrrfolioProperties,
    private val telegramClient: TelegramClient,
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    @EventListener(ApplicationReadyEvent::class)
    fun registerMenuButton() {
        if (!properties.miniapp.enabled) return
        if (!telegramClient.isConfigured()) return
        val base = properties.publicBaseUrl.trimEnd('/')
        if (!base.startsWith("https://")) {
            logger.info("Mini App menu button skipped: publicBaseUrl is not HTTPS")
            return
        }
        runCatching {
            telegramClient.setChatMenuButton(
                text = "Purrrfolio",
                webAppUrl = "$base/app",
            )
        }.onFailure { logger.warn("Failed to register the Mini App menu button", it) }
    }
}
