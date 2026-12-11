package com.anry88.purrrfolio.web

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.core.Ordered
import org.springframework.core.annotation.Order
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

/** The browser surface: its pages, its assets and its API. Never `/bot` or the Mini App. */
internal object WebPaths {
    fun path(request: HttpServletRequest): String = request.servletPath.ifEmpty { request.requestURI }

    fun matches(uri: String): Boolean =
        uri == "/web" || uri.startsWith("/web/") || uri == "/api/web" || uri.startsWith("/api/web/")

    fun isApi(uri: String): Boolean = uri == "/api/web" || uri.startsWith("/api/web/")
}

/**
 * Response headers for the browser client.
 *
 * No inline script or style is used, so the policy can stay strict. `frame-ancestors`
 * blocks clickjacking even in browsers that ignore `X-Frame-Options`. API responses are
 * marked `no-store` so a shared machine does not keep another player's catalogue.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class WebSecurityHeadersFilter : OncePerRequestFilter() {

    override fun shouldNotFilter(request: HttpServletRequest): Boolean =
        !WebPaths.matches(WebPaths.path(request))

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        response.setHeader("Content-Security-Policy", CSP)
        response.setHeader("X-Content-Type-Options", "nosniff")
        response.setHeader("Referrer-Policy", "no-referrer")
        response.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
        response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        if (WebPaths.isApi(WebPaths.path(request))) response.setHeader("Cache-Control", "no-store")
        filterChain.doFilter(request, response)
    }

    private companion object {
        const val CSP = "default-src 'self'; img-src 'self' data:; " +
            "script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline'; " +
            "connect-src 'self' https://oauth.telegram.org; frame-src https://oauth.telegram.org; " +
            "frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    }
}
