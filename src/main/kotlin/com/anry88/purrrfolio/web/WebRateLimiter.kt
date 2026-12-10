package com.anry88.purrrfolio.web

import org.springframework.stereotype.Component
import java.time.Duration
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap

/** Raised when a caller exceeds its window. Carries the Retry-After value in seconds. */
class WebRateLimitException(val retryAfterSeconds: Long) : RuntimeException("rate limited")

/**
 * Small in-memory fixed-window limiter for the browser surface.
 *
 * The web client runs as a single service instance for the pilot, so a shared
 * store would be premature. Login is limited per client address and mutations per
 * session: a whole NAT does not share the mutation budget, and a stolen cookie
 * cannot be replayed faster than a normal player can click.
 */
@Component
class WebRateLimiter {

    private class Window(val startedAt: Instant, var count: Int)

    private val windows = ConcurrentHashMap<String, Window>()

    fun require(key: String, limit: Int, window: Duration, now: Instant = Instant.now()) {
        val current = windows.compute(key) { _, existing ->
            when {
                existing == null || Duration.between(existing.startedAt, now) >= window -> Window(now, 1)
                existing.count <= limit -> existing.apply { count += 1 }
                else -> existing
            }
        } ?: return
        if (current.count > limit) {
            val elapsed = Duration.between(current.startedAt, now)
            val retryAfter = (window.seconds - elapsed.seconds).coerceAtLeast(1)
            throw WebRateLimitException(retryAfter)
        }
        if (windows.size > CLEANUP_THRESHOLD) {
            windows.entries.removeIf { Duration.between(it.value.startedAt, now) >= window }
        }
    }

    private companion object {
        const val CLEANUP_THRESHOLD = 10_000
    }
}
