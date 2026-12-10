package com.anry88.purrrfolio.web

import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Instant

class WebRateLimiterTest {

    private val limiter = WebRateLimiter()
    private val start = Instant.parse("2026-12-10T10:00:00Z")
    private val window = Duration.ofMinutes(1)

    @Test
    fun `a caller may spend its whole budget and then gets a retry hint`() {
        repeat(3) { limiter.require("login:1.2.3.4", 3, window, start) }

        assertThatThrownBy { limiter.require("login:1.2.3.4", 3, window, start.plusSeconds(20)) }
            .isInstanceOf(WebRateLimitException::class.java)
            .satisfies({ error ->
                assertThat((error as WebRateLimitException).retryAfterSeconds).isBetween(39L, 40L)
            })
    }

    @Test
    fun `the window resets after its duration`() {
        repeat(3) { limiter.require("mutate:session", 3, window, start) }

        limiter.require("mutate:session", 3, window, start.plusSeconds(61))
    }

    @Test
    fun `separate keys do not share a budget`() {
        repeat(3) { limiter.require("login:a", 3, window, start) }

        limiter.require("login:b", 3, window, start)
        limiter.require("mutate:a", 3, window, start)
    }
}
