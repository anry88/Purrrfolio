package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.repository.PackDeliveryRepository
import com.anry88.purrrfolio.telegram.TelegramClient
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.DisposableBean
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.client.HttpClientErrorException
import java.time.OffsetDateTime
import java.util.concurrent.Executors
import java.util.concurrent.Semaphore
import java.util.concurrent.TimeUnit

@Component
class PackDeliveryWorker(
    private val jobs: PackDeliveryRepository,
    private val game: GameService,
    transactionManager: PlatformTransactionManager,
) : DisposableBean {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val transactions = TransactionTemplate(transactionManager)
    private val slots = Semaphore(2)
    private val executor = Executors.newFixedThreadPool(2) { task -> Thread(task, "pack-delivery").apply { isDaemon = true } }

    /** The shared scheduler only submits bounded work; it never waits on Telegram. */
    @Scheduled(initialDelay = 1000, fixedDelay = 500)
    fun scheduled() {
        repeat(2) {
            if (!slots.tryAcquire()) return
            try {
                executor.execute {
                    try { dispatchOne() }
                    catch (e: Exception) { logger.warn("Pack delivery worker failed", e) }
                    finally { slots.release() }
                }
            } catch (e: RuntimeException) {
                slots.release()
                if (!executor.isShutdown) throw e
            }
        }
    }

    fun dispatchOne(now: OffsetDateTime = OffsetDateTime.now()): Boolean {
        val startedAt = System.nanoTime()
        fun currentTime() = now.plusNanos(System.nanoTime() - startedAt)
        return transactions.execute {
            val job = jobs.lockDue(now) ?: return@execute false
            if (!jobs.lockChat(job.chatId, now)) return@execute false
            try {
                val complete = game.sendPackDeliveryStep(job.updateId, job.chatId, job.nextStep)
                val finished = currentTime()
                // Telegram allows 20 messages/minute in groups, about one/second privately.
                val until = finished.plusNanos(if (job.chatId < 0) 3_100_000_000L else 1_100_000_000L)
                jobs.advance(job, finished, until, complete)
            } catch (e: Exception) {
                val finished = currentTime()
                when {
                    e is HttpClientErrorException.TooManyRequests -> {
                        val delay = TelegramClient.retryAfterSeconds(e)?.coerceAtLeast(1) ?: 60
                        jobs.pause(job, finished.plusSeconds(delay), "rate_limited")
                        logger.warn("Pack delivery {} paused for {} seconds", job.updateId, delay)
                    }
                    e is HttpClientErrorException && !GameService.isRetryableTelegramClientStatus(e.statusCode.value()) -> {
                        jobs.fail(job, finished, "telegram_${e.statusCode.value()}")
                        logger.warn("Pack delivery {} failed with Telegram {}", job.updateId, e.statusCode.value())
                    }
                    else -> {
                        jobs.pause(job, finished.plusSeconds(5), "temporary_failure")
                        logger.warn("Pack delivery {} will retry", job.updateId, e)
                    }
                }
            }
            true
        } ?: false
    }

    override fun destroy() {
        executor.shutdown()
        if (!executor.awaitTermination(20, TimeUnit.SECONDS)) executor.shutdownNow()
    }
}
