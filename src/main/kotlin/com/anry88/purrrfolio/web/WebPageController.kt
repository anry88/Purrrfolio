package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.http.HttpStatus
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
 */
@RestController
class WebPageController(private val properties: PurrrfolioProperties) {

    @GetMapping("/web")
    fun web(): ResponseEntity<Void> =
        if (properties.web.enabled) {
            ResponseEntity.status(HttpStatus.FOUND).location(URI.create("/web/")).build()
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        }

    /**
     * Bootstrap data for the shell: only public values. No token, secret or player
     * data is ever returned here, and the sign-in URL stays null until the session
     * API exists.
     */
    @GetMapping("/api/web/launch")
    fun launch(): ResponseEntity<Map<String, Any?>> =
        if (properties.web.enabled) {
            ResponseEntity.ok(
                mapOf(
                    "enabled" to true,
                    "botUsername" to properties.telegram.botUsername,
                    "pageSize" to properties.web.pageSize,
                    "loginUrl" to null,
                ),
            )
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        }
}

/** Hides the whole browser surface while the feature flag is off. */
@Component
class WebClientGate(private val properties: PurrrfolioProperties) : OncePerRequestFilter() {

    override fun shouldNotFilter(request: HttpServletRequest): Boolean =
        properties.web.enabled || !isWebPath(request.requestURI)

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        response.sendError(HttpServletResponse.SC_NOT_FOUND)
    }

    internal fun isWebPath(uri: String): Boolean =
        uri == "/web" || uri.startsWith("/web/") || uri == "/api/web" || uri.startsWith("/api/web/")
}
