package com.anry88.purrrfolio.miniapp

import org.springframework.dao.DuplicateKeyException
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component
import org.springframework.stereotype.Repository
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.time.OffsetDateTime

data class MiniAppOperation(
    val userId: Long,
    val operationId: String,
    val kind: String,
    val result: String,
    val createdAt: OffsetDateTime,
)

@Repository
class MiniAppOperationRepository(private val jdbcTemplate: JdbcTemplate) {

    fun find(userId: Long, operationId: String): MiniAppOperation? = jdbcTemplate.query(
        "SELECT * FROM miniapp_operations WHERE user_id = ? AND operation_id = ?",
        { rs, _ ->
            MiniAppOperation(
                userId = rs.getLong("user_id"),
                operationId = rs.getString("operation_id"),
                kind = rs.getString("kind"),
                result = rs.getString("result"),
                createdAt = rs.getObject("created_at", OffsetDateTime::class.java),
            )
        },
        userId,
        operationId,
    ).firstOrNull()

    fun insert(userId: Long, operationId: String, kind: String, resultJson: String) {
        jdbcTemplate.update(
            "INSERT INTO miniapp_operations (user_id, operation_id, kind, result) VALUES (?, ?, ?, ?::jsonb)",
            userId,
            operationId,
            kind,
            resultJson,
        )
    }
}

/**
 * Runs a Mini App mutation at most once per (player, operation id).
 *
 * The callback executes inside one transaction, so a double tap, a network retry
 * or a concurrent bot action cannot repeat the mutation. A previously stored
 * result is replayed verbatim after a connection drop. The callback returns the
 * JSON result to persist; the unique constraint is the last line of defence.
 */
@Component
class MiniAppOperationExecutor(
    private val operations: MiniAppOperationRepository,
    transactionManager: PlatformTransactionManager,
) {
    private val transactions = TransactionTemplate(transactionManager)

    fun executeOnce(userId: Long, operationId: String, kind: String, block: () -> String?): String? {
        require(operationId.length in 8..128) { "operation id must be 8..128 characters" }
        operations.find(userId, operationId)?.let { stored ->
            require(stored.kind == kind) { "operation id is already used for ${stored.kind}" }
            return stored.result
        }
        val result = transactions.execute {
            operations.find(userId, operationId)?.let { stored ->
                require(stored.kind == kind) { "operation id is already used for ${stored.kind}" }
                return@execute stored.result
            }
            // A null result means the operation was a no-op (for example no packs
            // left). Nothing was mutated, so no receipt is stored and a later retry
            // with the same id may still succeed.
            val json = block() ?: return@execute null
            try {
                operations.insert(userId, operationId, kind, json)
            } catch (_: DuplicateKeyException) {
                return@execute operations.find(userId, operationId)?.result
                    ?: error("Concurrent Mini App operation vanished")
            }
            json
        }
        return result
    }
}
