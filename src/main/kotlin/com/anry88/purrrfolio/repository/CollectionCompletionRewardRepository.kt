package com.anry88.purrrfolio.repository

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Repository

@Repository
class CollectionCompletionRewardRepository(
    private val jdbcTemplate: JdbcTemplate,
) {
    /** Theme ids already rewarded for the given catalog version. */
    fun claimedThemeIds(userId: Long, catalogVersion: String): Set<String> =
        jdbcTemplate.queryForList(
            "SELECT theme_id FROM collection_completion_rewards WHERE user_id = ? AND catalog_version = ?",
            String::class.java,
            userId,
            catalogVersion,
        ).toSet()

    fun claim(userId: Long, themeId: String, catalogVersion: String, totalCards: Int): Boolean {
        val sql = """
            INSERT INTO collection_completion_rewards (user_id, theme_id, catalog_version, total_cards)
            VALUES (?, ?, ?, ?)
            ON CONFLICT (user_id, theme_id, catalog_version) DO NOTHING
        """.trimIndent()
        return jdbcTemplate.update(sql, userId, themeId, catalogVersion, totalCards) == 1
    }
}

