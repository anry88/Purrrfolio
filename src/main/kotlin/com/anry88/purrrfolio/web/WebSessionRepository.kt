package com.anry88.purrrfolio.web

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Repository
import java.time.OffsetDateTime
import java.util.UUID

data class WebSessionRecord(
    val id: UUID,
    val userId: Long,
    val tokenHash: String,
    val csrfHash: String,
    val firstName: String,
    val username: String?,
    val lastSeenAt: OffsetDateTime,
    val idleExpiresAt: OffsetDateTime,
    val absoluteExpiresAt: OffsetDateTime,
)

/**
 * JDBC storage for browser sessions. Every lookup filters revoked and expired rows in
 * SQL, so an expired cookie is rejected even if the application clock lags.
 */
@Repository
class WebSessionRepository(private val jdbc: JdbcTemplate) {

    fun create(
        userId: Long,
        tokenHash: String,
        csrfHash: String,
        userAgentHash: String,
        firstName: String,
        username: String?,
        idleExpiresAt: OffsetDateTime,
        absoluteExpiresAt: OffsetDateTime,
    ): UUID = checkNotNull(
        jdbc.queryForObject(
            """
            INSERT INTO web_sessions (
                user_id, token_hash, csrf_hash, user_agent_hash, first_name, username,
                idle_expires_at, absolute_expires_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            RETURNING id
            """.trimIndent(),
            UUID::class.java,
            userId,
            tokenHash,
            csrfHash,
            userAgentHash,
            firstName,
            username,
            idleExpiresAt,
            absoluteExpiresAt,
        ),
    )

    fun findActive(tokenHash: String, now: OffsetDateTime): WebSessionRecord? = jdbc.query(
        """
        SELECT id, user_id, token_hash, csrf_hash, first_name, username,
               last_seen_at, idle_expires_at, absolute_expires_at
        FROM web_sessions
        WHERE token_hash = ?
          AND revoked_at IS NULL
          AND idle_expires_at > ?
          AND absolute_expires_at > ?
        """.trimIndent(),
        { rs, _ ->
            WebSessionRecord(
                id = rs.getObject("id", UUID::class.java),
                userId = rs.getLong("user_id"),
                tokenHash = rs.getString("token_hash"),
                csrfHash = rs.getString("csrf_hash"),
                firstName = rs.getString("first_name"),
                username = rs.getString("username"),
                lastSeenAt = rs.getObject("last_seen_at", OffsetDateTime::class.java),
                idleExpiresAt = rs.getObject("idle_expires_at", OffsetDateTime::class.java),
                absoluteExpiresAt = rs.getObject("absolute_expires_at", OffsetDateTime::class.java),
            )
        },
        tokenHash,
        now,
        now,
    ).firstOrNull()

    fun touch(id: UUID, now: OffsetDateTime, idleExpiresAt: OffsetDateTime) {
        jdbc.update(
            "UPDATE web_sessions SET last_seen_at = ?, idle_expires_at = ? WHERE id = ? AND revoked_at IS NULL",
            now,
            idleExpiresAt,
            id,
        )
    }

    fun revoke(id: UUID, now: OffsetDateTime): Boolean =
        jdbc.update(
            "UPDATE web_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL",
            now,
            id,
        ) > 0

    fun revokeAll(userId: Long, now: OffsetDateTime): Int =
        jdbc.update(
            "UPDATE web_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
            now,
            userId,
        )

    fun countActive(userId: Long, now: OffsetDateTime): Int = checkNotNull(
        jdbc.queryForObject(
            """
            SELECT COUNT(*) FROM web_sessions
            WHERE user_id = ? AND revoked_at IS NULL AND idle_expires_at > ? AND absolute_expires_at > ?
            """.trimIndent(),
            Int::class.java,
            userId,
            now,
            now,
        ),
    )
}
