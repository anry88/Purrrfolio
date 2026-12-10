package com.anry88.purrrfolio.web

import org.assertj.core.api.Assertions.assertThat
import org.flywaydb.core.Flyway
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.datasource.DriverManagerDataSource
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.junit.jupiter.Testcontainers
import org.testcontainers.postgresql.PostgreSQLContainer
import java.time.OffsetDateTime
import java.time.ZoneOffset

/**
 * Verifies migration V25 against a real PostgreSQL: the repository, idle/absolute
 * expiry in SQL, touch throttling and revocation. The unit tests cover the service
 * layer; this proves the schema the pilot will run on.
 */
@Testcontainers(disabledWithoutDocker = true)
class WebSessionRepositoryPostgresTest {

    private lateinit var jdbc: JdbcTemplate
    private lateinit var repository: WebSessionRepository

    @BeforeEach
    fun setUp() {
        val dataSource = DriverManagerDataSource(postgres.jdbcUrl, postgres.username, postgres.password)
        Flyway.configure().dataSource(dataSource).load().migrate()
        jdbc = JdbcTemplate(dataSource)
        jdbc.execute("TRUNCATE TABLE web_sessions, users CASCADE")
        repository = WebSessionRepository(jdbc)
    }

    @Test
    fun `a session is found by token hash and expires on both clocks`() {
        val userId = insertUser(7001)
        val now = OffsetDateTime.now(ZoneOffset.UTC).withNano(0)
        val id = repository.create(
            userId = userId,
            tokenHash = "token-hash",
            csrfHash = "csrf-hash",
            userAgentHash = "agent-hash",
            firstName = "Web",
            username = "webplayer",
            idleExpiresAt = now.plusDays(7),
            absoluteExpiresAt = now.plusDays(30),
        )

        val found = requireNotNull(repository.findActive("token-hash", now))
        assertThat(found.id).isEqualTo(id)
        assertThat(found.userId).isEqualTo(userId)
        assertThat(found.firstName).isEqualTo("Web")
        assertThat(found.username).isEqualTo("webplayer")

        assertThat(repository.findActive("token-hash", now.plusDays(8))).isNull()
        assertThat(repository.findActive("other-token", now)).isNull()
        assertThat(repository.countActive(userId, now)).isEqualTo(1)
        assertThat(repository.countActive(userId, now.plusDays(31))).isZero()
    }

    @Test
    fun `touch extends the idle window without moving the absolute one`() {
        val userId = insertUser(7001)
        val now = OffsetDateTime.now(ZoneOffset.UTC).withNano(0)
        val id = repository.create(
            userId = userId,
            tokenHash = "token-hash",
            csrfHash = "csrf-hash",
            userAgentHash = "agent-hash",
            firstName = "Web",
            username = null,
            idleExpiresAt = now.plusDays(7),
            absoluteExpiresAt = now.plusDays(30),
        )

        repository.touch(id, now.plusDays(6), now.plusDays(13))

        val found = requireNotNull(repository.findActive("token-hash", now.plusDays(12)))
        assertThat(found.idleExpiresAt).isEqualTo(now.plusDays(13))
        assertThat(found.absoluteExpiresAt).isEqualTo(now.plusDays(30))
        assertThat(repository.findActive("token-hash", now.plusDays(31))).isNull()
    }

    @Test
    fun `revocation is immediate and logout everywhere covers every row`() {
        val userId = insertUser(7001)
        val now = OffsetDateTime.now(ZoneOffset.UTC).withNano(0)

        fun create(hash: String) = repository.create(
            userId = userId,
            tokenHash = hash,
            csrfHash = "csrf-$hash",
            userAgentHash = "agent-hash",
            firstName = "Web",
            username = null,
            idleExpiresAt = now.plusDays(7),
            absoluteExpiresAt = now.plusDays(30),
        )

        val first = create("first")
        create("second")
        create("third")

        assertThat(repository.revoke(first, now)).isTrue
        assertThat(repository.revoke(first, now)).isFalse
        assertThat(repository.findActive("first", now)).isNull()
        assertThat(repository.countActive(userId, now)).isEqualTo(2)

        assertThat(repository.revokeAll(userId, now)).isEqualTo(2)
        assertThat(repository.countActive(userId, now)).isZero()
        assertThat(repository.revokeAll(userId, now)).isZero()
    }

    private fun insertUser(telegramUserId: Long): Long = requireNotNull(
        jdbc.queryForObject(
            "INSERT INTO users (telegram_user_id, language, registration_source) VALUES (?, 'en', 'direct') RETURNING id",
            Long::class.java,
            telegramUserId,
        ),
    )

    companion object {
        @Container
        @JvmField
        val postgres = PostgreSQLContainer("postgres:16-alpine")
    }
}
