package com.anry88.purrrfolio.repository

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Repository
import java.time.OffsetDateTime

data class CardAcquisitionRow(
    val cardId: String,
    val quantity: Int,
    val xpEach: Int,
    val source: String,
    val receivedAt: OffsetDateTime,
)

/** Read-only access to the immutable acquisition history used by XP screens. */
@Repository
class CardAcquisitionRepository(private val jdbcTemplate: JdbcTemplate) {

    fun countForUser(userId: Long): Int =
        jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM card_acquisitions WHERE user_id = ?",
            Int::class.java,
            userId,
        ) ?: 0

    fun findPage(userId: Long, offset: Int, limit: Int): List<CardAcquisitionRow> =
        jdbcTemplate.query(
            """
                SELECT card_id, quantity, xp_each, source,
                       COALESCE(received_at, recorded_at) AS received_at
                FROM card_acquisitions
                WHERE user_id = ?
                ORDER BY COALESCE(received_at, recorded_at) DESC, id DESC
                LIMIT ? OFFSET ?
            """.trimIndent(),
            { rs, _ ->
                CardAcquisitionRow(
                    cardId = rs.getString("card_id"),
                    quantity = rs.getInt("quantity"),
                    xpEach = rs.getInt("xp_each"),
                    source = rs.getString("source"),
                    receivedAt = rs.getObject("received_at", OffsetDateTime::class.java),
                )
            },
            userId,
            limit,
            offset,
        )
}
