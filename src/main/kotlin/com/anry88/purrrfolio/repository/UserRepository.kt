package com.anry88.purrrfolio.repository

import com.anry88.purrrfolio.models.User
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.time.OffsetDateTime

@Repository
class UserRepository(private val jdbcTemplate: JdbcTemplate) {

    private val userRowMapper = RowMapper { rs: ResultSet, _: Int ->
        User(
            id = rs.getLong("id"),
            xp = rs.getLong("xp"),
            telegramUserId = rs.getObject("telegram_user_id", Long::class.javaObjectType),
            language = rs.getString("language"),
            lastFreePackOpenedAt = rs.getObject("last_free_pack_opened_at", OffsetDateTime::class.java),
            lastFreeCardAt = rs.getObject("last_free_card_at", OffsetDateTime::class.java),
            craftPoints = runCatching { rs.getInt("craft_points") }.getOrDefault(0),
            registrationSource = runCatching { rs.getString("registration_source") }.getOrDefault("direct") ?: "direct",
            availablePacks = rs.getInt("available_packs"),
            createdAt = rs.getObject("created_at", OffsetDateTime::class.java),
            updatedAt = rs.getObject("updated_at", OffsetDateTime::class.java),
        )
    }

    fun findByTelegramUserId(telegramUserId: Long): User? {
        val sql = "SELECT * FROM users WHERE telegram_user_id = ?"
        val results = jdbcTemplate.query(sql, userRowMapper, telegramUserId)
        return results.firstOrNull()
    }

    fun findById(id: Long): User? {
        val sql = "SELECT * FROM users WHERE id = ?"
        val results = jdbcTemplate.query(sql, userRowMapper, id)
        return results.firstOrNull()
    }

    fun create(telegramUserId: Long?, language: String, registrationSource: String = "direct"): User {
        val sql = """
            INSERT INTO users (telegram_user_id, language, registration_source, available_packs)
            VALUES (?, ?, ?, 0)
            RETURNING *
        """.trimIndent()
        val results = jdbcTemplate.query(sql, userRowMapper, telegramUserId, language, registrationSource)
        return results.first()
    }

    fun createIfAbsent(telegramUserId: Long, language: String, registrationSource: String = "direct"): User? {
        val sql = """
            INSERT INTO users (telegram_user_id, language, registration_source, available_packs)
            VALUES (?, ?, ?, 0)
            ON CONFLICT (telegram_user_id) DO NOTHING
            RETURNING *
        """.trimIndent()
        return jdbcTemplate.query(sql, userRowMapper, telegramUserId, language, registrationSource).firstOrNull()
    }

    fun attachTelegram(userId: Long, telegramId: Long): Boolean = jdbcTemplate.update(
        "UPDATE users SET telegram_user_id = ? WHERE id = ? AND telegram_user_id IS NULL",
        telegramId, userId,
    ) == 1

    /** Must be called inside the transaction that mutates this player's pack balance. */
    fun lockById(userId: Long): Boolean {
        val sql = "SELECT id FROM users WHERE id = ? FOR UPDATE"
        return jdbcTemplate.query(sql, { rs, _ -> rs.getLong("id") }, userId).isNotEmpty()
    }

    fun updateLanguage(userId: Long, language: String) {
        val sql = "UPDATE users SET language = ?, updated_at = NOW() WHERE id = ?"
        jdbcTemplate.update(sql, language, userId)
    }

    fun updateAvailablePacks(userId: Long, delta: Int) {
        val sql = """
            UPDATE users 
            SET available_packs = available_packs + ?, updated_at = NOW() 
            WHERE id = ? AND available_packs + ? >= 0
        """.trimIndent()
        jdbcTemplate.update(sql, delta, userId, delta)
    }

    fun updateLastFreePackOpenedAt(userId: Long, timestamp: OffsetDateTime) {
        val sql = "UPDATE users SET last_free_pack_opened_at = ?, updated_at = NOW() WHERE id = ?"
        jdbcTemplate.update(sql, timestamp, userId)
    }

    fun updateLastFreeCardAt(userId: Long, timestamp: OffsetDateTime) {
        val sql = "UPDATE users SET last_free_card_at = ?, free_card_notified_for = NULL, free_card_reminded_at = NULL, notification_retry_at = NULL, updated_at = NOW() WHERE id = ?"
        jdbcTemplate.update(sql, timestamp, userId)
    }

    fun claimFreeCardIfDue(userId: Long, timestamp: OffsetDateTime, intervalHours: Int): Boolean {
        val dueBefore = timestamp.minusHours(intervalHours.toLong())
        val sql = """
            UPDATE users
            SET last_free_card_at = ?, free_card_notified_for = NULL, free_card_reminded_at = NULL, notification_retry_at = NULL, updated_at = NOW()
            WHERE id = ? AND (last_free_card_at IS NULL OR last_free_card_at <= ?)
        """.trimIndent()
        return jdbcTemplate.update(sql, timestamp, userId, dueBefore) == 1
    }

    fun updateCraftPoints(userId: Long, points: Int) {
        val sql = "UPDATE users SET craft_points = ?, updated_at = NOW() WHERE id = ? AND ? >= 0"
        jdbcTemplate.update(sql, points, userId, points)
    }

    fun isTelegramBlocked(telegramUserId: Long): Boolean =
        jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM users WHERE telegram_user_id = ? AND telegram_blocked_at IS NOT NULL",
            Int::class.java, telegramUserId,
        ) != 0

    fun markTelegramBlocked(telegramUserId: Long) {
        jdbcTemplate.update(
            "UPDATE users SET telegram_blocked_at = COALESCE(telegram_blocked_at, NOW()) WHERE telegram_user_id = ?",
            telegramUserId,
        )
    }

    // Only a private incoming update establishes that the bot can contact this player again.
    fun markTelegramReachable(telegramUserId: Long) {
        jdbcTemplate.update(
            "UPDATE users SET telegram_blocked_at = NULL, notification_retry_at = NULL WHERE telegram_user_id = ? AND telegram_blocked_at IS NOT NULL",
            telegramUserId,
        )
    }
}
