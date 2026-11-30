package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.collection.CollectionCompletionRewardService
import com.anry88.purrrfolio.collection.CollectionService
import com.anry88.purrrfolio.config.EconomyProperties
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.pack.PackOpeningService
import com.anry88.purrrfolio.repository.CollectionCompletionRewardRepository
import com.anry88.purrrfolio.repository.FreeCardReceipt
import com.anry88.purrrfolio.repository.FreeCardReceiptRepository
import com.anry88.purrrfolio.repository.GroupRaffleRepository
import com.anry88.purrrfolio.repository.MarketRepository
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.PackOpeningReceiptRepository
import com.anry88.purrrfolio.repository.PaymentRepository
import com.anry88.purrrfolio.repository.PaymentSupportRepository
import com.anry88.purrrfolio.repository.ProcessedUpdateRepository
import com.anry88.purrrfolio.repository.RandomTradeRepository
import com.anry88.purrrfolio.repository.ReferralRewardRepository
import com.anry88.purrrfolio.repository.TelegramCardFileRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.telegram.TelegramChat
import com.anry88.purrrfolio.telegram.TelegramClient
import com.anry88.purrrfolio.telegram.TelegramMessage
import com.anry88.purrrfolio.telegram.TelegramInlineQuery
import com.anry88.purrrfolio.telegram.TelegramInlineQueryResultArticle
import com.anry88.purrrfolio.telegram.TelegramReplyMarkup
import com.anry88.purrrfolio.telegram.TelegramUpdate
import com.anry88.purrrfolio.telegram.TelegramUser
import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.kotlinModule
import org.assertj.core.api.Assertions.assertThat
import org.flywaydb.core.Flyway
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource
import org.mockito.Mockito.mock
import org.mockito.Mockito.mockingDetails
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.datasource.DataSourceTransactionManager
import org.springframework.jdbc.datasource.DriverManagerDataSource
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.junit.jupiter.Testcontainers
import org.testcontainers.postgresql.PostgreSQLContainer
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

@Testcontainers(disabledWithoutDocker = true)
class PackOpeningPostgresIntegrationTest {
    private lateinit var jdbc: JdbcTemplate
    private lateinit var transactionManager: DataSourceTransactionManager
    private lateinit var properties: PurrrfolioProperties
    private lateinit var catalog: CardCatalog
    private lateinit var collectionService: CollectionService
    private lateinit var packOpeningService: PackOpeningService
    private lateinit var registrationService: PlayerRegistrationService
    private lateinit var openingService: PackOpeningTransactionService
    private lateinit var userRepository: UserRepository
    private lateinit var userCardRepository: UserCardRepository
    private lateinit var packLedgerRepository: PackLedgerRepository
    private lateinit var packOpeningReceiptRepository: PackOpeningReceiptRepository
    private lateinit var referralRewardRepository: ReferralRewardRepository
    private lateinit var telegramCardFileRepository: TelegramCardFileRepository
    private lateinit var completionRewardService: CollectionCompletionRewardService
    private lateinit var processedUpdateRepository: ProcessedUpdateRepository

    @BeforeEach
    fun setUp() {
        val dataSource = DriverManagerDataSource(postgres.jdbcUrl, postgres.username, postgres.password)
        Flyway.configure().dataSource(dataSource).load().migrate()
        jdbc = JdbcTemplate(dataSource)
        jdbc.execute("TRUNCATE TABLE users, processed_telegram_updates CASCADE")
        transactionManager = DataSourceTransactionManager(dataSource)
        properties = PurrrfolioProperties(
            publicBaseUrl = "https://purrrfolio.example",
            telegram = TelegramProperties(botToken = "test", botUsername = "PurrrfolioBot"),
            economy = EconomyProperties(starterPacks = 1, cardsPerPack = 3),
        )
        catalog = CardCatalog(ObjectMapper().registerModule(kotlinModule()))
        collectionService = CollectionService(catalog)
        packOpeningService = PackOpeningService(catalog)
        userRepository = UserRepository(jdbc)
        userCardRepository = UserCardRepository(jdbc)
        packLedgerRepository = PackLedgerRepository(jdbc)
        packOpeningReceiptRepository = PackOpeningReceiptRepository(jdbc)
        referralRewardRepository = ReferralRewardRepository(jdbc)
        telegramCardFileRepository = TelegramCardFileRepository(jdbc)
        processedUpdateRepository = ProcessedUpdateRepository(jdbc)
        completionRewardService = CollectionCompletionRewardService(
            catalog,
            userCardRepository,
            CollectionCompletionRewardRepository(jdbc),
            packLedgerRepository,
            transactionManager,
        )
        registrationService = PlayerRegistrationService(
            properties,
            userRepository,
            packLedgerRepository,
            referralRewardRepository,
            transactionManager,
        )
        openingService = PackOpeningTransactionService(
            properties,
            catalog,
            packOpeningService,
            collectionService,
            completionRewardService,
            userRepository,
            userCardRepository,
            packLedgerRepository,
            packOpeningReceiptRepository,
            transactionManager,
        )
    }

    @Test
    fun `concurrent registration grants starter packs exactly once`() {
        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        try {
            val attempts = (1..2).map {
                executor.submit<PlayerRegistrationResult> {
                    start.await()
                    registrationService.registerIfMissing(telegramUserId = 7001, language = "en", registrationSource = "direct")
                }
            }
            start.countDown()
            val results = attempts.map { it.get(10, TimeUnit.SECONDS) }

            assertThat(results.map { it.user.id }.distinct()).hasSize(1)
            assertThat(results.count { it.created }).isEqualTo(1)
            assertThat(packLedgerRepository.getTotalAvailablePacks(results.first().user.id)).isEqualTo(1)
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_ledger", Int::class.java)).isEqualTo(1)
        } finally {
            executor.shutdownNow()
        }
    }

    @Test
    fun `referral registration keeps three starter packs and grants five extra packs to both players once`() {
        val referralProperties = properties.copy(
            economy = EconomyProperties(starterPacks = 3, referralBonusPacks = 5, cardsPerPack = 3),
        )
        val referralRegistrationService = PlayerRegistrationService(
            referralProperties,
            userRepository,
            packLedgerRepository,
            referralRewardRepository,
            transactionManager,
        )
        val referrer = referralRegistrationService.registerIfMissing(7101, "en", "direct").user

        val first = referralRegistrationService.registerIfMissing(7102, "ru", "ref_${referrer.id}")
        val retry = referralRegistrationService.registerIfMissing(7102, "ru", "ref_${referrer.id}")

        assertThat(first.created).isTrue()
        assertThat(first.referralReward?.referrer?.id).isEqualTo(referrer.id)
        assertThat(first.referralReward?.packsEach).isEqualTo(5)
        assertThat(first.referralReward?.referrerRewarded).isTrue()
        assertThat(retry.created).isFalse()
        assertThat(retry.referralReward).isNull()
        assertThat(packLedgerRepository.getTotalAvailablePacks(first.user.id)).isEqualTo(8)
        assertThat(packLedgerRepository.getTotalAvailablePacks(referrer.id)).isEqualTo(8)
        assertThat(packLedgerRepository.findByUserId(first.user.id).associate { it.source to it.quantity })
            .containsEntry("starter", 3)
            .containsEntry("referral_joiner", 5)
        assertThat(packLedgerRepository.findByUserId(referrer.id).associate { it.source to it.quantity })
            .containsEntry("starter", 3)
            .containsEntry("referral_referrer", 5)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `unknown referral keeps starter packs without granting a bonus`() {
        val referralProperties = properties.copy(
            economy = EconomyProperties(starterPacks = 3, referralBonusPacks = 5, cardsPerPack = 3),
        )
        val referralRegistrationService = PlayerRegistrationService(
            referralProperties,
            userRepository,
            packLedgerRepository,
            referralRewardRepository,
            transactionManager,
        )

        val registration = referralRegistrationService.registerIfMissing(7103, "en", "ref_999999")

        assertThat(registration.referralReward).isNull()
        assertThat(packLedgerRepository.getTotalAvailablePacks(registration.user.id)).isEqualTo(3)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isZero()
    }

    @Test
    fun `one referrer rewards at most ten newcomers per calendar month`() {
        val referralProperties = properties.copy(
            economy = EconomyProperties(
                starterPacks = 3,
                referralBonusPacks = 5,
                referralMonthlyLimit = 10,
                cardsPerPack = 3,
            ),
        )
        val referralRegistrationService = PlayerRegistrationService(
            referralProperties,
            userRepository,
            packLedgerRepository,
            referralRewardRepository,
            transactionManager,
        )
        val referrer = referralRegistrationService.registerIfMissing(7200, "en", "direct").user

        val newcomers = (1L..11L).map { index ->
            referralRegistrationService.registerIfMissing(7200 + index, "en", "ref_${referrer.id}")
        }

        assertThat(newcomers.take(10)).allSatisfy { registration ->
            assertThat(registration.referralReward).isNotNull()
            assertThat(packLedgerRepository.getTotalAvailablePacks(registration.user.id)).isEqualTo(8)
        }
        assertThat(newcomers.last().referralReward).isNotNull()
        assertThat(newcomers.last().referralReward?.referrerRewarded).isFalse()
        assertThat(packLedgerRepository.getTotalAvailablePacks(newcomers.last().user.id)).isEqualTo(8)
        assertThat(packLedgerRepository.getTotalAvailablePacks(referrer.id)).isEqualTo(53)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isEqualTo(11)
        assertThat(
            jdbc.queryForObject(
                "SELECT COUNT(*) FROM referral_rewards WHERE referrer_rewarded",
                Int::class.java,
            ),
        ).isEqualTo(10)
    }

    @Test
    fun `two simultaneous taps cannot spend one pack twice`() {
        val user = registrationService.registerIfMissing(7002, "en", "direct").user
        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        try {
            val attempts = (1..2).map {
                executor.submit<PackOpeningAttempt> {
                    start.await()
                    openingService.open(user.id, date = LocalDate.of(2026, 9, 1), fromGroupChat = false)
                }
            }
            start.countDown()
            val results = attempts.map { it.get(10, TimeUnit.SECONDS) }

            assertThat(results.count { it is PackOpeningAttempt.Opened }).isEqualTo(1)
            assertThat(results.count { it is PackOpeningAttempt.NoPacks }).isEqualTo(1)
            assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
            assertThat(userCardRepository.findByUserId(user.id).sumOf { it.quantity }).isEqualTo(3)
        } finally {
            executor.shutdownNow()
        }
    }

    @Test
    fun `retrying the same Telegram update restores cards without another debit`() {
        val user = registrationService.registerIfMissing(7004, "en", "direct").user

        val first = openingService.open(user.id, date = LocalDate.of(2026, 9, 1), fromGroupChat = false, updateId = 9100)
        val retry = openingService.open(user.id, date = LocalDate.of(2026, 9, 1), fromGroupChat = false, updateId = 9100)

        assertThat(first).isInstanceOf(PackOpeningAttempt.Opened::class.java)
        assertThat(retry).isInstanceOf(PackOpeningAttempt.Opened::class.java)
        assertThat((retry as PackOpeningAttempt.Opened).cards.map { it.id })
            .containsExactlyElementsOf((first as PackOpeningAttempt.Opened).cards.map { it.id })
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
        assertThat(userCardRepository.findByUserId(user.id).sumOf { it.quantity }).isEqualTo(3)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_opening_receipts", Int::class.java)).isEqualTo(1)
    }

    @ParameterizedTest
    @CsvSource(
        "halloween, 2026-11-15",
        "christmas-new-year, 2027-01-15",
        "valentines-day, 2027-02-28",
        "st-patricks-day, 2027-03-31",
    )
    fun `retries after event expiry restore pack and free-card receipts without another grant`(
        themeId: String,
        lastDay: LocalDate,
    ) {
        val user = registrationService.registerIfMissing(7005, "en", "direct").user
        val cards = catalog.cardsByCollection(themeId)
        val cardIds = cards.take(3).map { it.id }
        val freeCardId = cards.last().id
        val claimedAt = lastDay.atTime(12, 0).atOffset(ZoneOffset.UTC)
        packLedgerRepository.addPacks(user.id, PackOpeningTransactionService.OPENED_PACK_SOURCE, -1)
        userCardRepository.addCards(user.id, cardIds + freeCardId)
        packOpeningReceiptRepository.insert(9101, user.id, cardIds, cardIds.toSet(), emptyList())
        FreeCardReceiptRepository(jdbc).insert(9102, FreeCardReceipt(user.id, freeCardId, true, emptyList(), claimedAt))

        val retry = openingService.open(
            user.id, date = lastDay.plusDays(1), fromGroupChat = false, updateId = 9101,
        ) as PackOpeningAttempt.Opened
        val freeRetry = freeClaims().claim(user.id, claimedAt.plusDays(1), false, 9102) as FreeCardAttempt.Claimed

        assertThat(retry.cards.map { it.id }).containsExactlyElementsOf(cardIds)
        assertThat(freeRetry.card.id).isEqualTo(freeCardId)
        assertThat(freeRetry.claimedAt).isEqualTo(claimedAt)
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
        val holding = userCardRepository.findByUserId(user.id)
        assertThat(holding.map { it.cardId }).containsExactlyInAnyOrderElementsOf(cardIds + freeCardId)
        assertThat(holding.sumOf { it.quantity }).isEqualTo(4)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_opening_receipts", Int::class.java)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM free_card_receipts", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `game flow opens in PostgreSQL saves cards sends photos and completes update`() {
        val user = registrationService.registerIfMissing(7003, "en", "direct").user
        val telegramClient = mock(TelegramClient::class.java)
        val gameService = createGameService(telegramClient)

        gameService.handle(
            TelegramUpdate(
                updateId = 9001,
                message = TelegramMessage(
                    messageId = 1,
                    text = "/pack",
                    chat = TelegramChat(id = 7003, type = "private"),
                    from = TelegramUser(id = 7003, languageCode = "en"),
                ),
            ),
        )

        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
        assertThat(userCardRepository.findByUserId(user.id).sumOf { it.quantity }).isEqualTo(3)
        assertThat(processedUpdateRepository.isProcessed(9001)).isTrue()

        val photoCalls = mockingDetails(telegramClient).invocations.filter { it.method.name == "sendPhoto" }
        assertThat(photoCalls).hasSize(3)
        val keyboards = photoCalls.mapNotNull { it.arguments[3] as? TelegramReplyMarkup }
        assertThat(keyboards).allSatisfy { keyboard ->
            val shareButton = keyboard.inlineKeyboard.orEmpty().flatten().single()
            assertThat(shareButton.url).isNull()
            assertThat(shareButton.switchInlineQuery).startsWith("share:${user.id}:")
        }

        val sentTexts = mockingDetails(telegramClient).invocations
            .filter { it.method.name == "sendMessage" }
            .mapNotNull { it.arguments.getOrNull(1) as? String }
        assertThat(sentTexts).anyMatch { it.contains("Pack opened") && it.contains("Collection progress") }
    }

    @Test
    fun `inline share sends cached card with hidden referral link and start button`() {
        val user = registrationService.registerIfMissing(7010, "ru", "direct").user
        userCardRepository.addCards(user.id, listOf("tennis-kitty"))
        telegramCardFileRepository.upsert("tennis-kitty", "telegram-photo-file-id")
        val telegramClient = mock(TelegramClient::class.java)
        val gameService = createGameService(telegramClient)

        gameService.handle(
            TelegramUpdate(
                updateId = 9004,
                inlineQuery = TelegramInlineQuery(
                    id = "inline-1",
                    from = TelegramUser(id = 7010, languageCode = "ru"),
                    query = "share:${user.id}:tennis-kitty",
                ),
            ),
        )

        val call = mockingDetails(telegramClient).invocations
            .single { it.method.name == "answerInlineQuery" }
        assertThat(call.arguments[0]).isEqualTo("inline-1")
        val results = call.arguments[1] as List<*>
        val result = results.single() as TelegramInlineQueryResultArticle
        assertThat(result.title).isEqualTo("👆 Нажми, чтобы отправить: Теннисист")
        assertThat(result.thumbnailUrl).isEqualTo("https://purrrfolio.example/assets/cards/tennis-kitty.png")
        val richMessage = result.inputMessageContent.richMessage
        assertThat(richMessage.html).contains("tg://photo?id=card")
            .contains("Мне выпал котик")
            .contains("<a href=\"https://t.me/PurrrfolioBot?start=ref_${user.id}\"")
            .doesNotContain("/assets/cards/")
        assertThat(richMessage.media.single().media.media).isEqualTo("telegram-photo-file-id")
        assertThat(result.replyMarkup?.inlineKeyboard.orEmpty().flatten().single().url)
            .isEqualTo("https://t.me/PurrrfolioBot?start=ref_${user.id}")
        assertThat(processedUpdateRepository.isProcessed(9004)).isTrue()
    }

    @Test
    fun `first start atomically grants starter pack and shows dedicated opening button`() {
        val telegramClient = mock(TelegramClient::class.java)
        val gameService = createGameService(telegramClient)

        gameService.handle(
            TelegramUpdate(
                updateId = 9002,
                message = TelegramMessage(
                    messageId = 2,
                    text = "/start ref_42",
                    chat = TelegramChat(id = 7005, type = "private"),
                    from = TelegramUser(id = 7005, languageCode = "en"),
                ),
            ),
        )

        val user = userRepository.findByTelegramUserId(7005)
        assertThat(user).isNotNull
        assertThat(user!!.registrationSource).isEqualTo("ref_42")
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isEqualTo(1)
        assertThat(processedUpdateRepository.isProcessed(9002)).isTrue()

        val messages = mockingDetails(telegramClient).invocations.filter { it.method.name == "sendMessage" }
        assertThat(messages).hasSize(2)
        assertThat(messages[0].arguments[1] as String).contains("Welcome to Purrrfolio")
        assertThat(messages[1].arguments[1] as String).contains("starter packs")
        val starterKeyboard = messages[1].arguments[2] as TelegramReplyMarkup
        assertThat(starterKeyboard.inlineKeyboard.orEmpty().flatten().single().callbackData)
            .isEqualTo("menu:open-pack")
    }

    @Test
    fun `first start through referral notifies both players and shows full pack balance`() {
        val referrer = registrationService.registerIfMissing(7006, "ru", "direct").user
        val telegramClient = mock(TelegramClient::class.java)
        val gameService = createGameService(telegramClient)

        gameService.handle(
            TelegramUpdate(
                updateId = 9003,
                message = TelegramMessage(
                    messageId = 3,
                    text = "/start ref_${referrer.id}",
                    chat = TelegramChat(id = 7007, type = "private"),
                    from = TelegramUser(id = 7007, languageCode = "en"),
                ),
            ),
        )

        val joiner = checkNotNull(userRepository.findByTelegramUserId(7007))
        assertThat(packLedgerRepository.getTotalAvailablePacks(joiner.id)).isEqualTo(6)
        assertThat(packLedgerRepository.getTotalAvailablePacks(referrer.id)).isEqualTo(6)

        val messages = mockingDetails(telegramClient).invocations.filter { it.method.name == "sendMessage" }
        val joinerMessages = messages.filter { it.arguments[0] == 7007L }
        val referrerMessages = messages.filter { it.arguments[0] == 7006L }
        assertThat(joinerMessages).hasSize(3)
        assertThat(joinerMessages.last().arguments[1] as String).contains("Referral bonus").contains("5")
        val joinerKeyboard = joinerMessages.last().arguments[2] as TelegramReplyMarkup
        assertThat(joinerKeyboard.inlineKeyboard.orEmpty().flatten().single().text).contains("6")
        assertThat(referrerMessages).hasSize(1)
        assertThat(referrerMessages.single().arguments[1] as String).contains("Новый игрок").contains("5")
    }

    @ParameterizedTest
    @CsvSource("private,94001", "group,-94001", "supergroup,-10094001")
    fun `help removes old keyboard in groups and menu retains inline actions`(type: String, chatId: Long) {
        val telegram = mock(TelegramClient::class.java)
        val game = createGameService(telegram)
        val user = registrationService.registerIfMissing(94001, "en", "direct").user
        game.handle(TelegramUpdate(message = TelegramMessage(
            chat = TelegramChat(chatId, type), from = TelegramUser(id = 94001), text = "/help",
        )))
        var messages = mockingDetails(telegram).invocations.filter { it.method.name == "sendMessage" }
        assertThat(messages).hasSize(1)
        val helpMarkup = messages.single().arguments[2] as TelegramReplyMarkup
        if (type == "private") {
            assertThat(helpMarkup.inlineKeyboard).isNotEmpty()
        } else {
            assertThat(helpMarkup.removeKeyboard).isTrue()
            assertThat(helpMarkup.keyboard).isNull()
        }
        game.handle(TelegramUpdate(message = TelegramMessage(
            chat = TelegramChat(chatId, type), from = TelegramUser(id = 94001), text = "/menu",
        )))
        messages = mockingDetails(telegram).invocations.filter { it.method.name == "sendMessage" }
        assertThat(messages).hasSize(2)
        val menuMarkup = messages.last().arguments[2] as TelegramReplyMarkup
        assertThat(menuMarkup.keyboard).isNull()
        assertThat(menuMarkup.inlineKeyboard!!.flatten().map { it.callbackData })
            .contains("menu:pack", "menu:freecard", "menu:notifications", "menu:trade", "menu:collection")
        assertThat(userRepository.findById(user.id)).isNotNull()
    }

    @Test
    fun `notification command and button route to persisted settings`() {
        val telegram = mock(TelegramClient::class.java)
        val game = createGameService(telegram)
        val user = registrationService.registerIfMissing(94001, "en", "direct").user
        game.handle(TelegramUpdate(message = TelegramMessage(
            chat = TelegramChat(94001, "private"), from = TelegramUser(id = 94001), text = "/notifications",
        )))
        val reply = mockingDetails(telegram).invocations.single { it.method.name == "sendMessage" }
        assertThat((reply.arguments[2] as TelegramReplyMarkup).inlineKeyboard!!.flatten().map { it.callbackData })
            .containsExactly("notify:${user.id}:10h", "notify:${user.id}:1d", "notify:${user.id}:3d", "notify:${user.id}:off")
        game.handle(TelegramUpdate(callbackQuery = com.anry88.purrrfolio.telegram.TelegramCallbackQuery(
            id = "settings", from = TelegramUser(id = 94001), data = "notify:${user.id}:off",
            message = TelegramMessage(chat = TelegramChat(94001, "private")),
        )))
        assertThat(com.anry88.purrrfolio.repository.NotificationRepository(jdbc).find(user.id)!!.enabled).isFalse()
    }

    @Test
    fun `group activity does not clear blocked marker but private contact does`() {
        registrationService.registerIfMissing(94001, "en", "direct")
        val game = createGameService(mock(TelegramClient::class.java))
        userRepository.markTelegramBlocked(94001)
        game.handle(TelegramUpdate(message = TelegramMessage(
            chat = TelegramChat(-10094001, "supergroup"), from = TelegramUser(id = 94001), text = "/help",
        )))
        assertThat(userRepository.isTelegramBlocked(94001)).isTrue()
        game.handle(TelegramUpdate(message = TelegramMessage(
            chat = TelegramChat(94001, "private"), from = TelegramUser(id = 94001), text = "/help",
        )))
        assertThat(userRepository.isTelegramBlocked(94001)).isFalse()
    }

    @Test
    fun `Telegram membership updates persist block and unblock`() {
        registrationService.registerIfMissing(94001, "en", "direct")
        val game = createGameService(mock(TelegramClient::class.java))
        val mapper = ObjectMapper().registerModule(kotlinModule())
        fun membership(status: String) = mapper.readValue(
            """{"my_chat_member":{"chat":{"id":94001,"type":"private"},"new_chat_member":{"status":"$status"}}}""",
            TelegramUpdate::class.java,
        )
        game.handle(membership("kicked"))
        assertThat(userRepository.isTelegramBlocked(94001)).isTrue()
        game.handle(membership("member"))
        assertThat(userRepository.isTelegramBlocked(94001)).isFalse()
    }

    @Test
    fun `XP leaderboard repository only includes players observed in the requested chat`() {
        val alice = userRepository.create(7591, "en")
        val bob = userRepository.create(7592, "en")
        val outsider = userRepository.create(7593, "en")
        jdbc.update("UPDATE users SET xp = 1000 WHERE id = ?", outsider.id)
        jdbc.update("UPDATE users SET xp = 10 WHERE id = ?", bob.id)
        val members = GroupRaffleRepository(jdbc)
        members.trackMember(-7591, alice.id, "A", "private_a")
        members.trackMember(-7591, bob.id, "B", "private_b")
        members.trackMember(-7592, outsider.id, "Secret", "private_secret")
        val ranking = com.anry88.purrrfolio.repository.ChatLeaderboardRepository(jdbc)
        assertThat(ranking.candidates(-7591, 100).map { it.userId }).containsExactly(bob.id, alice.id)
        assertThat(ranking.candidates(-9999, 100)).isEmpty()
    }

    private fun freeClaims() = FreeCardClaimTransactionService(properties, catalog, packOpeningService,
        userRepository, userCardRepository, com.anry88.purrrfolio.repository.FreeCardReceiptRepository(jdbc),
        completionRewardService, transactionManager)

    @Test
    fun `pack XP counts every drawn card and replay and refund do not change it`() {
        val user = registrationService.registerIfMissing(7601, "en", "direct").user
        val opened = openingService.open(user.id, LocalDate.of(2026, 10, 7), false, 7601) as PackOpeningAttempt.Opened
        val expected = opened.cards.sumOf { it.rarity.xp }.toLong()
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(expected)
        assertThat(jdbc.queryForObject("SELECT SUM(quantity) FROM card_acquisitions WHERE user_id = ? AND source = 'pack'", Long::class.java, user.id)).isEqualTo(3)
        assertThat(openingService.open(user.id, LocalDate.of(2026, 10, 8), false, 7601)).isEqualTo(opened)
        packLedgerRepository.addPacks(user.id, "stars", 3)
        packLedgerRepository.addPacks(user.id, "refund", -3)
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(expected)
        assertThat(jdbc.queryForObject("SELECT SUM(quantity * xp_each) FROM card_acquisitions WHERE user_id = ?", Long::class.java, user.id)).isEqualTo(expected)
    }

    @Test
    fun `rarity XP includes duplicates and inventory transfers and returns award zero`() {
        val user = userRepository.create(7602, "en")
        val cards = com.anry88.purrrfolio.catalog.CardRarity.entries.map { catalog.cardsByRarity(it).first() }
        val draws = cards + cards.last()
        userCardRepository.addDrawnCards(user.id, draws, com.anry88.purrrfolio.repository.CardDrawSource.PACK, 7602)
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(43)
        userCardRepository.addCards(user.id, draws.map { it.id }, "market_return")
        val recipient = userRepository.create(7603, "en")
        userCardRepository.transferCard(user.id, recipient.id, cards.first().id)
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(43)
        assertThat(userRepository.findById(recipient.id)!!.xp).isZero()
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM card_acquisitions WHERE source = 'market_return' AND xp_each <> 0", Int::class.java)).isZero()
        assertThat(jdbc.queryForObject("SELECT SUM(quantity) FROM card_acquisitions WHERE user_id = ?", Long::class.java, user.id)).isEqualTo(14)
    }

    @Test
    fun `free card receipt remains idempotent after cooldown and a new claim grants XP again`() {
        val user = userRepository.create(7604, "en")
        val now = java.time.OffsetDateTime.parse("2026-10-07T12:00:00Z")
        val first = freeClaims().claim(user.id, now, false, 7604) as FreeCardAttempt.Claimed
        val xp = first.card.rarity.xp.toLong()
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(xp)
        assertThat(freeClaims().claim(user.id, now.plusHours(6), false, 7604)).isEqualTo(first)
        assertThat(userRepository.findById(user.id)!!.lastFreeCardAt).isEqualTo(now)
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(xp)
        val second = freeClaims().claim(user.id, now.plusHours(6), false, 7605) as FreeCardAttempt.Claimed
        assertThat(userRepository.findById(user.id)!!.xp).isEqualTo(xp + second.card.rarity.xp)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM free_card_receipts WHERE user_id = ?", Int::class.java, user.id)).isEqualTo(2)
        assertThat(jdbc.queryForObject("SELECT SUM(quantity) FROM card_acquisitions WHERE user_id = ?", Long::class.java, user.id)).isEqualTo(2)
    }

    @Test
    fun `concurrent free claims commit exactly one card and one XP award`() {
        val user = userRepository.create(7606, "en")
        val now = java.time.OffsetDateTime.parse("2026-10-07T12:00:00Z")
        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        try {
            val futures = (1..2).map { n -> executor.submit<FreeCardAttempt> {
                start.await(); freeClaims().claim(user.id, now, false, 7610L + n)
            } }
            start.countDown()
            val results = futures.map { it.get(10, TimeUnit.SECONDS) }
            assertThat(results.filterIsInstance<FreeCardAttempt.Claimed>()).hasSize(1)
            assertThat(results.filterIsInstance<FreeCardAttempt.Wait>()).hasSize(1)
            assertThat(userRepository.findById(user.id)!!.xp)
                .isEqualTo(results.filterIsInstance<FreeCardAttempt.Claimed>().single().card.rarity.xp.toLong())
            assertThat(userCardRepository.findByUserId(user.id).sumOf { it.quantity }).isEqualTo(1)
        } finally { executor.shutdownNow() }
    }

    @Test
    fun `failure writing free receipt rolls back cooldown inventory history and XP`() {
        val user = userRepository.create(7607, "en")
        jdbc.execute("""CREATE FUNCTION fail_free_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN RAISE EXCEPTION 'injected receipt failure'; END; $$""")
        jdbc.execute("CREATE TRIGGER fail_free_receipt BEFORE INSERT ON free_card_receipts FOR EACH ROW EXECUTE FUNCTION fail_free_receipt()")
        try {
            org.assertj.core.api.Assertions.assertThatThrownBy {
                freeClaims().claim(user.id, java.time.OffsetDateTime.parse("2026-10-07T12:00:00Z"), false, 7607)
            }.isInstanceOf(org.springframework.dao.DataAccessException::class.java)
            assertThat(userRepository.findById(user.id)!!.xp).isZero()
            assertThat(userRepository.findById(user.id)!!.lastFreeCardAt).isNull()
            assertThat(userCardRepository.findByUserId(user.id)).isEmpty()
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM card_acquisitions WHERE user_id = ?", Int::class.java, user.id)).isZero()
        } finally {
            jdbc.execute("DROP TRIGGER fail_free_receipt ON free_card_receipts")
            jdbc.execute("DROP FUNCTION fail_free_receipt()")
        }
    }

    @Test
    fun `historical migration takes per-card maximum of receipts and holdings including escrow`() {
        val ds = DriverManagerDataSource(postgres.jdbcUrl, postgres.username, postgres.password)
        ds.setConnectionProperties(java.util.Properties().apply { setProperty("currentSchema", "xp_upgrade") })
        Flyway.configure().dataSource(ds).schemas("xp_upgrade").target("20").load().migrate()
        val old = JdbcTemplate(ds)
        try {
            val id = old.queryForObject("INSERT INTO users (telegram_user_id,language) VALUES (7608,'en') RETURNING id", Long::class.java)!!
            val common = catalog.cardsByRarity(com.anry88.purrrfolio.catalog.CardRarity.COMMON).first().id
            val rare = catalog.cardsByRarity(com.anry88.purrrfolio.catalog.CardRarity.RARE).first().id
            val mythic = catalog.cardsByRarity(com.anry88.purrrfolio.catalog.CardRarity.MYTHIC).first().id
            val legendary = catalog.cardsByRarity(com.anry88.purrrfolio.catalog.CardRarity.LEGENDARY).first().id
            old.update("INSERT INTO user_cards (user_id,card_id,quantity) VALUES (?,?,4)", id, common)
            old.update("INSERT INTO market_listings (seller_id,card_id,status) VALUES (?,?,'ACTIVE'),(?,?,'ACTIVE'),(?,?,'CANCELLED')", id, common, id, legendary, id, rare)
            old.update("INSERT INTO random_trade_pool (user_id,card_id,status) VALUES (?,?,'WAITING'),(?,?,'MATCHED')", id, rare, id, mythic)
            old.update("INSERT INTO pack_opening_receipts (update_id,user_id,card_ids,new_card_ids) VALUES (7608,?,ARRAY[?,?,?],ARRAY[]::TEXT[])", id, common, common, mythic)
            old.update("INSERT INTO pack_ledger (user_id,source,quantity) VALUES (?,'stars',1),(?,'refund',-1)", id, id)
            Flyway.configure().dataSource(ds).schemas("xp_upgrade").load().migrate()
            assertThat(UserRepository(old).findById(id)!!.xp).isEqualTo(28)
            assertThat(old.queryForObject("SELECT SUM(quantity) FROM card_acquisitions WHERE source = 'legacy_pack'", Long::class.java)).isEqualTo(3)
            assertThat(old.queryForObject("SELECT SUM(quantity) FROM card_acquisitions WHERE source = 'legacy_baseline' AND received_at IS NULL", Long::class.java)).isEqualTo(5)
            assertThat(old.queryForObject("SELECT COUNT(DISTINCT opening_id) FROM card_acquisitions WHERE source = 'legacy_pack'", Int::class.java)).isEqualTo(1)
            Flyway.configure().dataSource(ds).schemas("xp_upgrade").load().migrate()
            assertThat(UserRepository(old).findById(id)!!.xp).isEqualTo(28)
        } finally { jdbc.execute("DROP SCHEMA xp_upgrade CASCADE") }
    }

    private fun createGameService(telegramClient: TelegramClient) =
        GameService(
            properties = properties,
            cardCatalog = catalog,
            collectionService = collectionService,
            collectionCompletionRewardService = completionRewardService,
            packOpeningService = packOpeningService,
            packOpeningTransactionService = openingService,
            playerRegistrationService = registrationService,
            cardShareLinkService = CardShareLinkService(properties),
            userRepository = userRepository,
            userCardRepository = userCardRepository,
            packLedgerRepository = packLedgerRepository,
            telegramCardFileRepository = telegramCardFileRepository,
            marketRepository = mock(MarketRepository::class.java),
            randomTradeRepository = mock(RandomTradeRepository::class.java),
            groupRaffleRepository = mock(GroupRaffleRepository::class.java),
            paymentRepository = mock(PaymentRepository::class.java),
            paymentSupportRepository = mock(PaymentSupportRepository::class.java),
            processedUpdateRepository = processedUpdateRepository,
            starsPurchaseService = mock(StarsPurchaseService::class.java),
            starsRefundService = mock(StarsRefundService::class.java),
            gameMetrics = mock(GameMetrics::class.java),
            telegramClient = telegramClient,
            notificationService = NotificationService(properties, com.anry88.purrrfolio.repository.NotificationRepository(jdbc), packLedgerRepository, userRepository, telegramClient, mock(GameMetrics::class.java), transactionManager),
            freeCardClaimService = FreeCardClaimTransactionService(properties, catalog, packOpeningService, userRepository,
                userCardRepository, com.anry88.purrrfolio.repository.FreeCardReceiptRepository(jdbc), completionRewardService, transactionManager),
            leaderboardService = ChatLeaderboardService(com.anry88.purrrfolio.repository.ChatLeaderboardRepository(jdbc), telegramClient),
            transactionManager = transactionManager,
        )

    companion object {
        @Container
        @JvmField
        val postgres = PostgreSQLContainer("postgres:16-alpine")
    }
}
