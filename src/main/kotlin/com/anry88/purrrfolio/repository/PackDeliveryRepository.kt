package com.anry88.purrrfolio.repository

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Repository
import java.time.OffsetDateTime

data class PackDeliveryJob(val updateId: Long, val chatId: Long, val nextStep: Int)

@Repository
class PackDeliveryRepository(private val jdbc: JdbcTemplate) {
    fun enqueue(updateId: Long, chatId: Long) {
        jdbc.update("""
            INSERT INTO pack_delivery_jobs(update_id, chat_id) VALUES (?, ?)
            ON CONFLICT (update_id) DO NOTHING
        """.trimIndent(), updateId, chatId)
    }

    /** Caller holds the job lock through one HTTP call, never a player lock. */
    fun lockDue(now: OffsetDateTime): PackDeliveryJob? = jdbc.query("""
        SELECT j.update_id, j.chat_id, j.next_step FROM pack_delivery_jobs j
        LEFT JOIN telegram_chat_delivery_state c ON c.chat_id = j.chat_id
        WHERE j.status = 'PENDING' AND j.next_attempt_at <= ?
          AND (c.next_send_at IS NULL OR c.next_send_at <= ?)
        ORDER BY j.next_attempt_at, j.update_id LIMIT 1 FOR UPDATE OF j SKIP LOCKED
    """.trimIndent(), { rs, _ -> PackDeliveryJob(rs.getLong(1), rs.getLong(2), rs.getInt(3)) }, now, now).firstOrNull()

    fun lockChat(chatId: Long, now: OffsetDateTime): Boolean {
        jdbc.update("INSERT INTO telegram_chat_delivery_state(chat_id, next_send_at) VALUES (?, ?) ON CONFLICT DO NOTHING", chatId, now)
        return jdbc.query("SELECT next_send_at FROM telegram_chat_delivery_state WHERE chat_id = ? FOR UPDATE SKIP LOCKED",
            { rs, _ -> rs.getObject(1, OffsetDateTime::class.java) }, chatId).firstOrNull()?.let { !it.isAfter(now) } ?: false
    }

    fun pause(job: PackDeliveryJob, until: OffsetDateTime, errorKind: String? = null) {
        jdbc.update("UPDATE pack_delivery_jobs SET next_attempt_at = ?, last_error_kind = ? WHERE update_id = ?", until, errorKind, job.updateId)
        jdbc.update("UPDATE telegram_chat_delivery_state SET next_send_at = GREATEST(next_send_at, ?) WHERE chat_id = ?", until, job.chatId)
    }

    fun advance(job: PackDeliveryJob, now: OffsetDateTime, until: OffsetDateTime, complete: Boolean) {
        jdbc.update("""
            UPDATE pack_delivery_jobs SET next_step = next_step + 1, next_attempt_at = ?, last_error_kind = NULL,
                status = ?, completed_at = ? WHERE update_id = ?
        """.trimIndent(), until, if (complete) "COMPLETE" else "PENDING", if (complete) now else null, job.updateId)
        jdbc.update("UPDATE telegram_chat_delivery_state SET next_send_at = ? WHERE chat_id = ?", until, job.chatId)
    }

    fun fail(job: PackDeliveryJob, now: OffsetDateTime, errorKind: String) {
        jdbc.update("UPDATE pack_delivery_jobs SET status = 'FAILED', completed_at = ?, last_error_kind = ? WHERE update_id = ?", now, errorKind, job.updateId)
    }
}
