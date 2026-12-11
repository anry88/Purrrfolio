package com.anry88.purrrfolio.web

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse

class WebSecurityHeadersFilterTest {

    private val filter = WebSecurityHeadersFilter()

    @Test
    fun `the shell gets a strict policy and clickjacking protection`() {
        val response = MockHttpServletResponse()
        filter.doFilter(MockHttpServletRequest("GET", "/web/index.html"), response, MockFilterChain())

        assertThat(response.getHeader("Content-Security-Policy"))
            .contains("default-src 'self'")
            .contains("script-src 'self' https://telegram.org")
            .contains("frame-src https://oauth.telegram.org")
            .contains("frame-ancestors 'none'")
            .doesNotContain("script-src 'self' https://telegram.org 'unsafe-inline'")
        assertThat(response.getHeader("X-Content-Type-Options")).isEqualTo("nosniff")
        assertThat(response.getHeader("Referrer-Policy")).isEqualTo("no-referrer")
        assertThat(response.getHeader("Cross-Origin-Opener-Policy")).isEqualTo("same-origin-allow-popups")
        assertThat(response.getHeader("Cache-Control")).isNull()
    }

    @Test
    fun `api responses are not cached`() {
        val response = MockHttpServletResponse()
        filter.doFilter(MockHttpServletRequest("GET", "/api/web/session"), response, MockFilterChain())

        assertThat(response.getHeader("Cache-Control")).isEqualTo("no-store")
        assertThat(response.getHeader("Content-Security-Policy")).contains("default-src 'self'")
    }

    @Test
    fun `the bot and the webhook are left untouched`() {
        listOf("/bot", "/webhook").forEach { path ->
            val response = MockHttpServletResponse()
            filter.doFilter(MockHttpServletRequest("POST", path), response, MockFilterChain())
            assertThat(response.getHeader("Content-Security-Policy")).describedAs(path).isNull()
        }
    }
}
