package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.telegram.TelegramClient
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.slf4j.LoggerFactory
import org.springframework.boot.context.event.ApplicationReadyEvent
import org.springframework.context.event.EventListener
import org.springframework.core.io.ClassPathResource
import org.springframework.core.io.Resource
import org.springframework.http.CacheControl
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.filter.OncePerRequestFilter
import java.net.URI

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
    fun app(): ResponseEntity<Void> = ResponseEntity.status(302).location(URI.create("/app/")).build()

    @GetMapping("/app/")
    fun shell(): ResponseEntity<Resource> = ResponseEntity.ok()
        .contentType(MediaType.parseMediaType("text/html;charset=UTF-8"))
        .cacheControl(CacheControl.noCache())
        .body(ClassPathResource("static/app/index.html"))

    @GetMapping("/api/miniapp/launch")
    fun launch(): Map<String, Any> = mapOf(
        "enabled" to properties.miniapp.enabled,
        "botUsername" to properties.telegram.botUsername,
    )
}

@Component
class MiniAppClientGate(private val properties: PurrrfolioProperties) : OncePerRequestFilter() {
    override fun shouldNotFilter(request: HttpServletRequest): Boolean {
        val path = request.servletPath.ifEmpty { request.requestURI }
        return path != "/app" && !path.startsWith("/app/") &&
            path != "/api/miniapp" && !path.startsWith("/api/miniapp/")
    }

    override fun doFilterInternal(request: HttpServletRequest, response: HttpServletResponse, filterChain: FilterChain) {
        response.setHeader("Cache-Control", "no-store")
        response.setHeader("Referrer-Policy", "no-referrer")
        response.setHeader("X-Content-Type-Options", "nosniff")
        if (!properties.miniapp.enabled) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND)
            return
        }
        filterChain.doFilter(request, response)
    }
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
