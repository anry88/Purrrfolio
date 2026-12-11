package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.core.Ordered
import org.springframework.core.annotation.Order
import org.springframework.core.io.ClassPathResource
import org.springframework.core.io.Resource
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.filter.OncePerRequestFilter
import java.net.URI

/**
 * Entry point for the browser client.
 *
 * The client itself is static (`src/main/resources/static/web/`) and has no build
 * step. It is gated by `purrrfolio.web.enabled` so the browser version can be
 * withdrawn without touching the bot, Mini App or the database.
 *
 * `/web` redirects to `/web/` because the shell loads its assets by relative path;
 * `/web/` is served explicitly, because Spring Boot only maps a welcome page for
 * `static/index.html`, not for a nested `static/web/index.html`.
 */
@RestController
class WebPageController(private val properties: PurrrfolioProperties) {

    @GetMapping("/web")
    fun web(request: HttpServletRequest? = null): ResponseEntity<Void> =
        if (properties.web.enabled) {
            val source = webRegistrationSource(request?.getParameter("ref"))
            val language = request?.getParameter("lang")?.takeIf { it == "en" || it == "ru" }
            val query = listOfNotNull(source?.let { "ref=$it" }, language?.let { "lang=$it" }).joinToString("&")
            val location = if (query.isEmpty()) "/web/" else "/web/?$query"
            ResponseEntity.status(HttpStatus.FOUND).location(URI.create(location)).build()
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        }

    @GetMapping("/web/")
    fun shell(): ResponseEntity<Resource> =
        if (properties.web.enabled) {
            ResponseEntity.ok()
                .contentType(SHELL_MEDIA_TYPE)
                .header(HttpHeaders.CACHE_CONTROL, "no-cache")
                .body(ClassPathResource(SHELL))
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        }

    /**
     * Bootstrap data for the shell: only public values. No token, secret or player
     * data is ever returned here.
     */
    @GetMapping("/api/web/launch")
    fun launch(): ResponseEntity<Map<String, Any?>> =
        if (properties.web.enabled) {
            ResponseEntity.ok(
                mapOf(
                    "enabled" to true,
                    "botUsername" to properties.telegram.botUsername,
                    "pageSize" to properties.web.pageSize,
                    "cardsPerPack" to properties.economy.cardsPerPack,
                    "botId" to properties.telegram.botToken.substringBefore(':').toLongOrNull(),
                ),
            )
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        }

    private companion object {
        const val SHELL = "static/web/index.html"
        val SHELL_MEDIA_TYPE: MediaType = MediaType.parseMediaType("text/html;charset=UTF-8")
    }
}

/** Hides the whole browser surface while the feature flag is off. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
class WebClientGate(private val properties: PurrrfolioProperties) : OncePerRequestFilter() {

    override fun shouldNotFilter(request: HttpServletRequest): Boolean =
        properties.web.enabled || !WebPaths.matches(WebPaths.path(request))

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        response.sendError(HttpServletResponse.SC_NOT_FOUND)
    }
}
