package com.anry88.purrrfolio.web

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Repository

data class WebPasswordAccount(val userId: Long, val salt: ByteArray, val hash: ByteArray, val iterations: Int)

@Repository
class WebPasswordRepository(private val jdbc: JdbcTemplate) {
    fun find(email: String): WebPasswordAccount? = jdbc.query(
        "SELECT user_id, salt, password_hash, iterations FROM web_password_accounts WHERE email = ?",
        { rs, _ -> WebPasswordAccount(rs.getLong("user_id"), rs.getBytes("salt"), rs.getBytes("password_hash"), rs.getInt("iterations")) },
        email,
    ).firstOrNull()

    fun create(email: String, account: WebPasswordAccount): Boolean = jdbc.update(
        """INSERT INTO web_password_accounts (email, user_id, salt, password_hash, iterations)
            VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING""",
        email, account.userId, account.salt, account.hash, account.iterations,
    ) == 1
}
