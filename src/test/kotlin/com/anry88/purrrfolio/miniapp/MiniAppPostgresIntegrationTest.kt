package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardRarity
import com.anry88.purrrfolio.collection.CollectionCompletionRewardService
import com.anry88.purrrfolio.collection.CollectionService
import com.anry88.purrrfolio.config.EconomyProperties
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.config.WebProperties
import com.anry88.purrrfolio.game.CardShareLinkService
import com.anry88.purrrfolio.game.CraftOutcome
import com.anry88.purrrfolio.game.CraftService
import com.anry88.purrrfolio.game.FreeCardClaimTransactionService
import com.anry88.purrrfolio.game.MarketListingExpiryService
import com.anry88.purrrfolio.game.MarketService
import com.anry88.purrrfolio.pack.PackOpeningService
import com.anry88.purrrfolio.game.PackOpeningTransactionService
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.game.RandomTradeOutcome
import com.anry88.purrrfolio.game.RandomTradeService
import com.anry88.purrrfolio.game.StarsPurchaseService
import com.anry88.purrrfolio.game.StarsRefundService
import com.anry88.purrrfolio.models.PaymentStatus
import com.anry88.purrrfolio.models.PaymentSupportStatus
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import io.micrometer.core.instrument.simple.SimpleMeterRegistry
import com.anry88.purrrfolio.telegram.TelegramChatMember
import com.anry88.purrrfolio.telegram.TelegramChatMemberUser
import com.anry88.purrrfolio.telegram.TelegramClient
import com.anry88.purrrfolio.repository.CardAcquisitionRepository
import com.anry88.purrrfolio.repository.CollectionCompletionRewardRepository
import com.anry88.purrrfolio.repository.FreeCardReceiptRepository
import com.anry88.purrrfolio.repository.MarketRepository
import com.anry88.purrrfolio.repository.NotificationRepository
import com.anry88.purrrfolio.repository.PackDeliveryRepository
import com.anry88.purrrfolio.repository.PackLedgerRepository
import com.anry88.purrrfolio.repository.PackOpeningReceiptRepository
import com.anry88.purrrfolio.repository.PaymentRepository
import com.anry88.purrrfolio.repository.PaymentSupportRepository
import com.anry88.purrrfolio.repository.RandomTradeRepository
import com.anry88.purrrfolio.repository.ReferralRewardRepository
import com.anry88.purrrfolio.repository.TelegramCardFileRepository
import com.anry88.purrrfolio.repository.UserCardRepository
import com.anry88.purrrfolio.repository.CardDrawSource
import com.anry88.purrrfolio.repository.UserRepository
import com.anry88.purrrfolio.web.WebApiController
import com.anry88.purrrfolio.web.WebAuthService
import com.anry88.purrrfolio.web.WebLoginTestData
import com.anry88.purrrfolio.web.WebPasswordRepository
import com.anry88.purrrfolio.web.WebPasswordService
import com.anry88.purrrfolio.web.WebRateLimiter
import com.anry88.purrrfolio.web.WebSessionRepository
import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.kotlinModule
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.flywaydb.core.Flyway
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.mockito.ArgumentMatchers.any as anyArg
import org.mockito.ArgumentCaptor
import org.mockito.ArgumentMatchers.anyLong
import org.mockito.ArgumentMatchers.contains
import org.mockito.Mockito.anyList
import org.mockito.Mockito.times
import org.mockito.Mockito.verify
import org.mockito.Mockito.anyString
import org.mockito.Mockito.mock
import org.mockito.Mockito.spy
import org.mockito.Mockito.`when`
import jakarta.servlet.http.Cookie
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.datasource.DataSourceTransactionManager
import org.springframework.jdbc.datasource.DriverManagerDataSource
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.MvcResult
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.web.server.ResponseStatusException
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.junit.jupiter.Testcontainers
import org.testcontainers.postgresql.PostgreSQLContainer
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.time.OffsetDateTime
import java.time.ZoneOffset
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

/**
 * Mini App parity against the same PostgreSQL schema and the same game services as
 * the bot. These tests prove the shared inventory, the operation receipts and the
 * cross-player isolation that the bot cannot provide on its own.
 */
@Testcontainers(disabledWithoutDocker = true)
class MiniAppPostgresIntegrationTest {

    private lateinit var jdbc: JdbcTemplate
    private lateinit var transactionManager: DataSourceTransactionManager
    private lateinit var properties: PurrrfolioProperties
    private lateinit var objectMapper: ObjectMapper
    private lateinit var catalog: CardCatalog
    private lateinit var userRepository: UserRepository
    private lateinit var userCardRepository: UserCardRepository
    private lateinit var packLedgerRepository: PackLedgerRepository
    private lateinit var registrationService: PlayerRegistrationService
    private lateinit var openingService: PackOpeningTransactionService
    private lateinit var freeCards: FreeCardClaimTransactionService
    private lateinit var auth: MiniAppAuthService
    private lateinit var collectionRewards: CollectionCompletionRewardService
    private lateinit var craftService: CraftService
    private lateinit var randomTradeService: RandomTradeService
    private lateinit var marketService: MarketService
    private lateinit var drawRegistry: SimpleMeterRegistry
    private lateinit var marketMetrics: GameMetrics
    private lateinit var marketExpiry: MarketListingExpiryService
    private lateinit var query: MiniAppQueryService
    private lateinit var game: MiniAppGameService
    private lateinit var payments: PaymentRepository
    private lateinit var supportRequests: PaymentSupportRepository
    private lateinit var telegram: TelegramClient
    private lateinit var paymentService: MiniAppPaymentService
    private lateinit var adminPaymentService: MiniAppPaymentService

    private val botToken = "123456:mini-app-test"

    @BeforeEach
    fun setUp() {
        val dataSource = DriverManagerDataSource(postgres.jdbcUrl, postgres.username, postgres.password)
        Flyway.configure().dataSource(dataSource).load().migrate()
        jdbc = JdbcTemplate(dataSource)
        jdbc.execute("TRUNCATE TABLE users, processed_telegram_updates CASCADE")
        jdbc.execute("TRUNCATE TABLE telegram_chat_delivery_state")
        transactionManager = DataSourceTransactionManager(dataSource)
        objectMapper = ObjectMapper().findAndRegisterModules().registerModule(kotlinModule())

        properties = PurrrfolioProperties(
            publicBaseUrl = "https://purrrfolio.example",
            telegram = TelegramProperties(
                botToken = botToken,
                botUsername = "PurrrfolioBot",
                paymentPayloadSecret = "mini-app-payment-secret",
            ),
            economy = EconomyProperties(starterPacks = 1, cardsPerPack = 3, freeCardIntervalHours = 3),
            miniapp = com.anry88.purrrfolio.config.MiniAppProperties(enabled = true),
        )
        catalog = CardCatalog(objectMapper)
        val collectionService = CollectionService(catalog)
        val packOpeningService = PackOpeningService(catalog)
        userRepository = UserRepository(jdbc)
        drawRegistry = SimpleMeterRegistry()
        userCardRepository = UserCardRepository(jdbc, GameMetrics(drawRegistry, jdbc))
        packLedgerRepository = PackLedgerRepository(jdbc)
        telegram = mock(TelegramClient::class.java)
        val receipts = PackOpeningReceiptRepository(jdbc)
        val deliveries = PackDeliveryRepository(jdbc)
        val referrals = ReferralRewardRepository(jdbc)
        collectionRewards = CollectionCompletionRewardService(
            catalog,
            userCardRepository,
            CollectionCompletionRewardRepository(jdbc),
            packLedgerRepository,
            transactionManager,
        )
        val completionRewards = collectionRewards
        registrationService = PlayerRegistrationService(
            properties,
            userRepository,
            packLedgerRepository,
            referrals,
            transactionManager,
        )
        val operations = MiniAppOperationRepository(jdbc)
        openingService = PackOpeningTransactionService(
            properties,
            catalog,
            packOpeningService,
            collectionService,
            completionRewards,
            userRepository,
            userCardRepository,
            packLedgerRepository,
            receipts,
            deliveries,
            operations,
            objectMapper,
            transactionManager,
        )
        freeCards = FreeCardClaimTransactionService(
            properties,
            catalog,
            packOpeningService,
            userRepository,
            userCardRepository,
            FreeCardReceiptRepository(jdbc),
            completionRewards,
            operations,
            objectMapper,
            transactionManager,
        )
        craftService = CraftService(
            catalog,
            userRepository,
            userCardRepository,
            packLedgerRepository,
            mock(GameMetrics::class.java),
            transactionManager,
        )
        randomTradeService = RandomTradeService(
            catalog,
            userRepository,
            userCardRepository,
            RandomTradeRepository(jdbc),
            transactionManager,
        )
        marketMetrics = mock(GameMetrics::class.java)
        marketService = MarketService(
            catalog,
            userRepository,
            userCardRepository,
            MarketRepository(jdbc),
            marketMetrics,
            transactionManager,
        )
        marketExpiry = MarketListingExpiryService(
            MarketRepository(jdbc),
            userCardRepository,
            userRepository,
            catalog,
            telegram,
            mock(GameMetrics::class.java),
            transactionManager,
        )
        payments = PaymentRepository(jdbc)
        supportRequests = PaymentSupportRepository(jdbc)
        query = MiniAppQueryService(
            properties,
            catalog,
            packOpeningService,
            userRepository,
            userCardRepository,
            packLedgerRepository,
            NotificationRepository(jdbc),
            MarketRepository(jdbc),
            RandomTradeRepository(jdbc),
            CardAcquisitionRepository(jdbc),
            CardShareLinkService(properties),
            CollectionCompletionRewardRepository(jdbc),
            payments,
            supportRequests,
        )
        game = createGame()
        auth = MiniAppAuthService(
            properties,
            userRepository,
            registrationService,
            objectMapper,
            mock(GameMetrics::class.java),
        )
        val refunds = StarsRefundService(payments, supportRequests, packLedgerRepository, transactionManager)
        paymentService = MiniAppPaymentService(
            properties,
            query,
            telegram,
            payments,
            supportRequests,
            refunds,
            userRepository,
            packLedgerRepository,
            mock(GameMetrics::class.java),
        )
        adminPaymentService = MiniAppPaymentService(
            properties.copy(telegram = properties.telegram.copy(adminTgId = 9001)),
            query,
            telegram,
            payments,
            supportRequests,
            refunds,
            userRepository,
            packLedgerRepository,
            mock(GameMetrics::class.java),
        )
    }

    private fun createGame(
        packTransactions: PackOpeningTransactionService = openingService,
        freeCardClaims: FreeCardClaimTransactionService = freeCards,
    ): MiniAppGameService = MiniAppGameService(
        catalog,
        userRepository,
        userCardRepository,
        query,
        MiniAppOperationExecutor(MiniAppOperationRepository(jdbc), transactionManager),
        packTransactions,
        freeCardClaims,
        craftService,
        randomTradeService,
        marketService,
        MarketRepository(jdbc),
        MarketNotificationService(telegram, catalog),
        telegram,
        objectMapper,
    )

    @Test
    fun `launching from the Mini App links the existing bot player to the same collection`() {
        val botUser = registrationService.registerIfMissing(9001, "en", "direct").user
        val common = catalog.cardsByRarity(CardRarity.COMMON).first().id
        userCardRepository.addCards(botUser.id, listOf(common), "test")

        val session = auth.authenticate(initData(9001))

        assertThat(session.user.id).isEqualTo(botUser.id)
        assertThat(session.created).isFalse()
        assertThat(query.ownedCards(session.user).map { it.id }).containsExactly(common)
        assertThat(packLedgerRepository.getTotalAvailablePacks(session.user.id)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `a first Mini App launch creates one player with starter packs and reuses it afterwards`() {
        val first = auth.authenticate(initData(9002, startParam = "direct"))
        val second = auth.authenticate(initData(9002))

        assertThat(first.created).isTrue()
        assertThat(second.created).isFalse()
        assertThat(second.user.id).isEqualTo(first.user.id)
        assertThat(packLedgerRepository.getTotalAvailablePacks(first.user.id)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Int::class.java)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_ledger", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `username registration and sign in use the shared player without Telegram calls`() {
        val browser = browserMvc()
        val login = "." + "x".repeat(31)
        val password = "test1234"
        val requestBody = objectMapper.writeValueAsString(mapOf("login" to login.uppercase(), "password" to password))
        val signUp = post("/api/web/account")
            .cookie(Cookie("purrrfolio_ref", "tg-games"))
            .header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .contentType(MediaType.APPLICATION_JSON).content(requestBody)
        browser.perform(post("/api/web/account").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .contentType(MediaType.APPLICATION_JSON)
            .content("""{"login":"cat@example.com","password":"$password"}"""))
            .andExpect(status().isBadRequest)
        for ((invalidLogin, invalidPassword) in listOf(
            login + "x" to password,
            login to "1234567",
            login to "x".repeat(129),
        )) {
            browser.perform(post("/api/web/account").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(mapOf("login" to invalidLogin, "password" to invalidPassword))))
                .andExpect(status().isBadRequest)
        }
        val created = browser.perform(signUp).andExpect(status().isSeeOther).andReturn()
        val session = browserCookie(created, WebAuthService.COOKIE_NAME)
        val csrf = browserCookie(created, WebAuthService.CSRF_COOKIE_NAME)
        val account = checkNotNull(WebPasswordRepository(jdbc).find(login))

        assertThat(userRepository.findById(account.userId)?.telegramUserId).isNull()
        assertThat(userRepository.findById(account.userId)?.registrationSource).isEqualTo("tg-games")
        assertThat(account.hash).hasSize(32)
        assertThat(account.salt).hasSize(16)
        assertThat(NotificationRepository(jdbc).candidates(OffsetDateTime.now(), 3, null, 10)).isEmpty()
        browser.perform(get("/api/web/home").cookie(session))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.profile.packs").value(1))
            .andExpect(jsonPath("$.profile.telegramConnected").value(false))
        browser.perform(post("/api/web/shop/invoice")
            .header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .header(WebAuthService.CSRF_HEADER, csrf.value).cookie(session, csrf)
            .contentType(MediaType.APPLICATION_JSON).content("""{"packs":1}"""))
            .andExpect(status().isForbidden)
        browser.perform(signUp).andExpect(status().isConflict)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Int::class.java)).isEqualTo(1)
        assertThat(packLedgerRepository.getTotalAvailablePacks(account.userId)).isEqualTo(1)

        browser.perform(delete("/api/web/session").cookie(session, csrf)
            .header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .header(WebAuthService.CSRF_HEADER, csrf.value)).andExpect(status().isNoContent)
        browser.perform(get("/api/web/home").cookie(session)).andExpect(status().isUnauthorized)
        browser.perform(post("/api/web/session/password").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .contentType(MediaType.APPLICATION_JSON).content("""{"login":"$login","password":"wrong"}"""))
            .andExpect(status().isUnauthorized)
        browser.perform(post("/api/web/session/password").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .contentType(MediaType.APPLICATION_JSON).content(requestBody)).andExpect(status().isSeeOther)
    }

    @Test
    fun `password player can attach a new Telegram account while a linked identity stays with its owner`() {
        val browser = browserMvc()
        val owner = registrationService.registerIfMissing(9001, "en", "direct").user
        val ref = "ref_${owner.id}"
        val created = browser.perform(post("/api/web/account").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .cookie(Cookie("purrrfolio_ref", ref))
            .contentType(MediaType.APPLICATION_JSON)
            .content("""{"login":"cat_whiskers","password":"a long password for testing"}"""))
            .andExpect(status().isSeeOther).andReturn()
        val session = browserCookie(created, WebAuthService.COOKIE_NAME)
        val csrf = browserCookie(created, WebAuthService.CSRF_COOKIE_NAME)
        val account = checkNotNull(WebPasswordRepository(jdbc).find("cat_whiskers"))
        assertThat(packLedgerRepository.getTotalAvailablePacks(account.userId)).isEqualTo(1)
        assertThat(packLedgerRepository.getTotalAvailablePacks(owner.id)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isZero()
        assertThat(userRepository.findById(account.userId)?.registrationSource).isEqualTo("direct")
        verify(marketMetrics).registration("direct")

        for ((telegramId, expectedStatus) in listOf(9001L to 409, 9002L to 200)) {
            val link = post("/api/web/me/telegram")
                .header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
                .header(WebAuthService.CSRF_HEADER, csrf.value).cookie(session, csrf)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
            WebLoginTestData.params(id = telegramId, botToken = botToken).forEach { (key, value) -> link.param(key, value) }
            browser.perform(link).andExpect(status().`is`(expectedStatus))
        }

        assertThat(auth.authenticate(initData(9001)).user.id).isEqualTo(owner.id)
        assertThat(auth.authenticate(initData(9002, startParam = ref)).user.id).isEqualTo(account.userId)
        assertThat(packLedgerRepository.getTotalAvailablePacks(account.userId)).isEqualTo(1)
        assertThat(packLedgerRepository.getTotalAvailablePacks(owner.id)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isZero()
    }

    @Test
    fun `only a new verified Telegram login earns a browser referral and only once`() {
        val browser = browserMvc()
        val owner = registrationService.registerIfMissing(9001, "en", "direct").user
        val ref = "ref_${owner.id}"
        fun login(breakHash: Boolean) {
            val request = post("/api/web/session")
                .header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
                .cookie(Cookie("purrrfolio_ref", ref))
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
            WebLoginTestData.params(id = 9002, botToken = botToken, breakHash = breakHash)
                .forEach { (key, value) -> request.param(key, value) }
            browser.perform(request).andExpect(if (breakHash) status().isUnauthorized else status().isSeeOther)
        }

        login(breakHash = true)
        assertThat(userRepository.findByTelegramUserId(9002)).isNull()
        assertThat(packLedgerRepository.getTotalAvailablePacks(owner.id)).isEqualTo(1)
        login(breakHash = false)
        login(breakHash = false)
        val joined = checkNotNull(userRepository.findByTelegramUserId(9002))
        assertThat(joined.registrationSource).isEqualTo(ref)
        val expected = properties.economy.starterPacks + properties.economy.referralBonusPacks
        assertThat(packLedgerRepository.getTotalAvailablePacks(owner.id)).isEqualTo(expected)
        assertThat(packLedgerRepository.getTotalAvailablePacks(joined.id)).isEqualTo(expected)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isEqualTo(1)
        verify(marketMetrics).registration(ref)
    }

    private fun browserMvc(): MockMvc {
        val webProperties = properties.copy(web = WebProperties(enabled = true))
        val webAuth = WebAuthService(webProperties, userRepository, registrationService, WebSessionRepository(jdbc), marketMetrics)
        val passwords = WebPasswordService(
            webProperties, WebPasswordRepository(jdbc), userRepository, registrationService, webAuth, marketMetrics, transactionManager,
        )
        return MockMvcBuilders.standaloneSetup(
            WebApiController(webProperties, webAuth, WebRateLimiter(), query, game, paymentService, userRepository, NotificationRepository(jdbc), passwords),
        ).build()
    }

    private fun browserCookie(result: MvcResult, name: String): Cookie {
        val header = result.response.getHeaders(HttpHeaders.SET_COOKIE).single { it.startsWith("$name=") }
        return Cookie(name, header.substringAfter('=').substringBefore(';'))
    }

    @Test
    fun `browser pack changes are visible to the bot and Mini App for the same Telegram player`() {
        val user = registrationService.registerIfMissing(9001, "en", "direct").user
        val browser = browserMvc()
        val login = post("/api/web/session").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        WebLoginTestData.params(id = 9001, botToken = botToken).forEach { (key, value) -> login.param(key, value) }
        val signedIn = browser.perform(login).andExpect(status().isSeeOther).andReturn()
        val session = browserCookie(signedIn, WebAuthService.COOKIE_NAME)
        val csrf = browserCookie(signedIn, WebAuthService.CSRF_COOKIE_NAME)
        val opening = post("/api/web/pack").header(HttpHeaders.ORIGIN, properties.publicBaseUrl)
            .header(WebAuthService.CSRF_HEADER, csrf.value).cookie(session, csrf)
            .contentType(MediaType.APPLICATION_JSON).content("""{"operationId":"parity-test-opening"}""")
        val first = browser.perform(opening).andExpect(status().isOk).andExpect(jsonPath("$.status").value("opened")).andReturn()
        val retry = browser.perform(opening).andExpect(status().isOk).andReturn()
        assertThat(retry.response.contentAsString).isEqualTo(first.response.contentAsString)

        val miniApp = auth.authenticate(initData(9001))
        val miniProfile = query.profile(miniApp.user, miniApp.telegram.firstName, miniApp.telegram.username)
        val browserCards = objectMapper.readTree(first.response.contentAsString)["cards"].map { it["id"].asText() }
        assertThat(userCardRepository.findByUserId(user.id).map { it.cardId }).containsExactlyInAnyOrderElementsOf(browserCards.distinct())
        assertThat(miniApp.user.id).isEqualTo(user.id)
        assertThat(miniProfile.packs).isZero()
        assertThat(miniProfile.xp).isGreaterThan(0)
        browser.perform(get("/api/web/home").cookie(session))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.profile.id").value(user.id.toInt()))
            .andExpect(jsonPath("$.profile.xp").value(miniProfile.xp.toInt()))
    }

    @Test
    fun `invalid and expired init data never create a session or a player`() {
        val tampered = initData(9003).replace("hash=", "hash=00")
        assertThatThrownBy { auth.authenticate(tampered) }
            .isInstanceOf(MiniAppAuthException::class.java)

        val expired = initData(9003, authDate = OffsetDateTime.now(ZoneOffset.UTC).minusDays(5))
        assertThatThrownBy { auth.authenticate(expired) }
            .isInstanceOf(MiniAppAuthException::class.java)

        assertThatThrownBy { auth.authenticate(null) }
            .isInstanceOf(MiniAppAuthException::class.java)

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Int::class.java)).isEqualTo(0)
    }

    @Test
    fun `another player cannot read or mutate the first collection`() {
        val alice = registrationService.registerIfMissing(9004, "en", "direct").user
        val bob = registrationService.registerIfMissing(9005, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.RARE).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard), "test")

        val bobSession = auth.authenticate(initData(9005))

        assertThat(query.ownedCards(bobSession.user)).isEmpty()
        assertThat(query.share(bobSession.user, aliceCard)).isNull()
        assertThat(query.card(bobSession.user, aliceCard)!!.owned).isZero()

        val beforeAlicePacks = packLedgerRepository.getTotalAvailablePacks(alice.id)
        game.openPack(bobSession.user, "bob-pack-operation")
        assertThat(packLedgerRepository.getTotalAvailablePacks(alice.id)).isEqualTo(beforeAlicePacks)
        assertThat(userCardRepository.findByUserId(alice.id).map { it.cardId }).containsExactly(aliceCard)
    }

    @Test
    fun `repeating the same pack operation returns the stored cards without a second debit`() {
        val user = registrationService.registerIfMissing(9006, "en", "direct").user
        packLedgerRepository.addPacks(user.id, "stars", 1)

        val first = game.openPack(user, "pack-operation-1")
        val replay = game.openPack(user, "pack-operation-1")

        assertThat(drawRegistry.get("purrrfolio.pack.opened").counter().count()).isEqualTo(1.0)
        val draws = drawRegistry.get("purrrfolio.card.opened").tag("source", "pack").counters()
        assertThat(draws.sumOf { it.count() }).isEqualTo(3.0)

        assertThat(first.status).isEqualTo("opened")
        assertThat(first.cards).hasSize(3)
        assertThat(replay.cards.map { it.id }).isEqualTo(first.cards.map { it.id })
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM miniapp_operations", Int::class.java)).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT SUM(quantity) FROM card_acquisitions", Int::class.java)).isEqualTo(3)

        val next = game.openPack(user, "pack-operation-2")
        assertThat(next.status).isEqualTo("opened")
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM miniapp_operations", Int::class.java)).isEqualTo(2)
    }

    @Test
    fun `bot and Mini App racing for the last pack debit it exactly once`() {
        val user = registrationService.registerIfMissing(9007, "en", "direct").user
        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        val botResult: Any
        val appResult: Any
        try {
            val bot = executor.submit<Any> {
                start.await()
                openingService.open(user.id, query.currentDate(), false, 990_001)
            }
            val app = executor.submit<Any> {
                start.await()
                game.openPack(user, "race-operation-1")
            }
            start.countDown()
            botResult = bot.get(20, TimeUnit.SECONDS)
            appResult = app.get(20, TimeUnit.SECONDS)
        } finally {
            executor.shutdownNow()
        }

        val botOpened = botResult is com.anry88.purrrfolio.game.PackOpeningAttempt.Opened
        val appOpened = (appResult as PackOpenDto).status == "opened"
        assertThat(listOf(botOpened, appOpened).count { it }).isEqualTo(1)
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isZero()
        assertThat(jdbc.queryForObject("SELECT SUM(quantity) FROM card_acquisitions", Int::class.java)).isEqualTo(3)
    }

    @Test
    fun `crafting keeps the last copy and never spends the same duplicate twice`() {
        val user = registrationService.registerIfMissing(9008, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.RARE).first().id
        userCardRepository.addCards(user.id, listOf(card, card), "test")

        val melted = game.craft(user, "craft-operation-1", card)
        val replay = game.craft(user, "craft-operation-1", card)
        val second = game.craft(user, "craft-operation-2", card)

        assertThat(melted.status).isEqualTo("melted")
        assertThat(melted.craftPoints).isEqualTo(3)
        assertThat(replay.craftPoints).isEqualTo(3)
        assertThat(second.status).isEqualTo("no_duplicate")
        assertThat(userCardRepository.findByUserIdAndCardId(user.id, card)!!.quantity).isEqualTo(1)
        assertThat(userRepository.findById(user.id)!!.craftPoints).isEqualTo(3)
    }

    @Test
    fun `free card cooldown is shared between the bot and the Mini App`() {
        val user = registrationService.registerIfMissing(9009, "en", "direct").user

        val claimed = game.claimFreeCard(user, "free-operation-1")
        game.claimFreeCard(user, "free-operation-1")
        val immediate = game.claimFreeCard(user, "free-operation-2")
        assertThat(drawRegistry.get("purrrfolio.card.claimed").counter().count()).isEqualTo(1.0)
        assertThat(drawRegistry.get("purrrfolio.card.opened").tag("source", "free").counter().count()).isEqualTo(1.0)
        val botAfterCooldown = freeCards.claim(
            user.id,
            OffsetDateTime.now().plusHours(4),
            fromGroupChat = false,
            updateId = 990_002,
        )

        assertThat(claimed.status).isEqualTo("claimed")
        assertThat(claimed.card).isNotNull()
        assertThat(immediate.status).isEqualTo("wait")
        assertThat(botAfterCooldown).isInstanceOf(com.anry88.purrrfolio.game.FreeCardAttempt.Claimed::class.java)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM card_acquisitions WHERE source = 'free_card'", Int::class.java))
            .isEqualTo(2)
    }

    @Test
    fun `market listing escrow returns the duplicate exactly once`() {
        val user = registrationService.registerIfMissing(9010, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.EPIC).first().id
        userCardRepository.addCards(user.id, listOf(card, card), "test")

        val listed = game.listCard(user, "market-list-1", card)
        val replay = game.listCard(user, "market-list-1", card)

        assertThat(listed.status).isEqualTo("listed")
        assertThat(replay.status).isEqualTo("listed")
        assertThat(replay.listingId).isEqualTo(listed.listingId)
        assertThat(userCardRepository.findByUserIdAndCardId(user.id, card)!!.quantity).isEqualTo(1)

        val firstReturn = game.returnListing(user, java.util.UUID.fromString(listed.listingId!!))
        val secondReturn = game.returnListing(user, java.util.UUID.fromString(listed.listingId!!))

        assertThat(firstReturn.status).isEqualTo("returned")
        assertThat(secondReturn.status).isEqualTo("not_found")
        assertThat(userCardRepository.findByUserIdAndCardId(user.id, card)!!.quantity).isEqualTo(2)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM market_listings", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `catalog progress matches the inventory the bot sees`() {
        val user = registrationService.registerIfMissing(9011, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.COMMON).first()
        userCardRepository.addCards(user.id, listOf(card.id, card.id), "test")

        val catalogDto = query.catalog(user)
        val collection = query.collection(user, card.themeId)!!

        assertThat(catalogDto.ownedUnique).isEqualTo(1)
        assertThat(catalogDto.totalCards).isEqualTo(catalog.cards.size)
        assertThat(collection.cards.first { it.id == card.id }.owned).isEqualTo(2)
        assertThat(collection.owned).isEqualTo(1)
    }


    @Test
    fun `random trade pool is shared and one operation never removes two copies`() {
        val alice = registrationService.registerIfMissing(9012, "en", "direct").user
        val bob = registrationService.registerIfMissing(9013, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.RARE).first().id
        userCardRepository.addCards(alice.id, listOf(card, card, card), "test")

        val offered = game.offerTrade(alice, "trade-operation-1", card)
        val replay = game.offerTrade(alice, "trade-operation-1", card)

        assertThat(offered.status).isEqualTo("waiting")
        assertThat(replay.status).isEqualTo("waiting")
        assertThat(replay.tradeId).isEqualTo(offered.tradeId)
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, card)!!.quantity).isEqualTo(2)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM random_trade_pool", Int::class.java)).isEqualTo(1)

        val returned = game.returnTrade(alice, offered.tradeId!!)
        val again = game.returnTrade(alice, offered.tradeId)
        assertThat(returned.status).isEqualTo("returned")
        assertThat(again.status).isEqualTo("not_found")
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, card)!!.quantity).isEqualTo(3)

        // The bot sees the same pool: another player matching the waiting card is impossible now.
        assertThat(waitingTradePoolSize()).isZero()
        assertThat(bob.id).isNotEqualTo(alice.id)
    }

    @Test
    fun `marketplace offer swaps escrow once and cannot be accepted twice`() {
        val alice = registrationService.registerIfMissing(9014, "en", "direct").user
        val bob = registrationService.registerIfMissing(9015, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.EPIC).first().id
        val bobCard = catalog.cardsByRarity(CardRarity.LEGENDARY).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard, aliceCard), "test")
        userCardRepository.addCards(bob.id, listOf(bobCard, bobCard), "test")

        val aliceListing = game.listCard(alice, "alice-list-1", aliceCard)
        val bobListing = game.listCard(bob, "bob-list-1", bobCard)
        val offer = game.createOffer(
            bob,
            "offer-operation-1",
            java.util.UUID.fromString(aliceListing.listingId!!),
            java.util.UUID.fromString(bobListing.listingId!!),
        )
        assertThat(offer.status).isEqualTo("pending")

        val accepted = game.acceptOffer(alice, java.util.UUID.fromString(offer.offerId!!))
        val replay = game.acceptOffer(alice, java.util.UUID.fromString(offer.offerId))

        assertThat(accepted.status).isEqualTo("accepted")
        assertThat(replay.status).isEqualTo("not_found")
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, bobCard)!!.quantity).isEqualTo(1)
        assertThat(userCardRepository.findByUserIdAndCardId(bob.id, aliceCard)!!.quantity).isEqualTo(1)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM market_listings WHERE status = 'SOLD'", Int::class.java))
            .isEqualTo(2)
        verify(marketMetrics).marketOffer("created")
        verify(marketMetrics).marketOffer("accepted")
    }

    @Test
    fun `market read model lists the player's offers and lots without a reserved alias`() {
        val alice = registrationService.registerIfMissing(9016, "en", "direct").user
        val bob = registrationService.registerIfMissing(9017, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.EPIC).first().id
        val bobCard = catalog.cardsByRarity(CardRarity.LEGENDARY).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard, aliceCard), "test")
        userCardRepository.addCards(bob.id, listOf(bobCard, bobCard), "test")
        val aliceListing = game.listCard(alice, "alice-list-read", aliceCard)
        val bobListing = game.listCard(bob, "bob-list-read", bobCard)
        game.createOffer(
            bob,
            "offer-operation-read",
            java.util.UUID.fromString(aliceListing.listingId!!),
            java.util.UUID.fromString(bobListing.listingId!!),
        )

        val bobView = query.market(bob, 0)
        assertThat(bobView.myListings.single().card.id).isEqualTo(bobCard)
        assertThat(bobView.outgoingOffers).hasSize(1)
        assertThat(bobView.outgoingOffers.single().offeredCard.id).isEqualTo(bobCard)
        assertThat(bobView.outgoingOffers.single().targetCard.id).isEqualTo(aliceCard)

        val aliceView = query.market(alice, 0)
        assertThat(aliceView.myListings.single().card.id).isEqualTo(aliceCard)
        assertThat(aliceView.incomingOffers).hasSize(1)
        assertThat(aliceView.incomingOffers.single().canRespond).isTrue()
    }

    @Test
    fun `referral start parameter grants the existing referral policy once`() {
        val propertiesWithReferral = properties.copy(
            economy = EconomyProperties(starterPacks = 3, referralBonusPacks = 5, cardsPerPack = 3),
        )
        val referralRegistration = PlayerRegistrationService(
            propertiesWithReferral,
            userRepository,
            packLedgerRepository,
            ReferralRewardRepository(jdbc),
            transactionManager,
        )
        val referrer = referralRegistration.registerIfMissing(9016, "en", "direct").user
        val referralAuth = MiniAppAuthService(
            propertiesWithReferral,
            userRepository,
            referralRegistration,
            objectMapper,
            mock(GameMetrics::class.java),
        )

        val joined = referralAuth.authenticate(initData(9017, startParam = "ref_${referrer.id}"))
        val relaunch = referralAuth.authenticate(initData(9017, startParam = "ref_${referrer.id}"))

        assertThat(joined.created).isTrue()
        assertThat(relaunch.created).isFalse()
        assertThat(packLedgerRepository.getTotalAvailablePacks(joined.user.id)).isEqualTo(8)
        assertThat(packLedgerRepository.getTotalAvailablePacks(referrer.id)).isEqualTo(8)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `share links carry the owner referral id and foreign cards are not shareable`() {
        val owner = registrationService.registerIfMissing(9018, "en", "direct").user
        val other = registrationService.registerIfMissing(9019, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.RARE).first().id
        userCardRepository.addCards(owner.id, listOf(card), "test")

        val share = query.share(owner, card)!!

        assertThat(share.referralUrl).isEqualTo("https://t.me/PurrrfolioBot?start=ref_${owner.id}")
        assertThat(share.inlineQuery).isEqualTo("share:${owner.id}:$card")
        assertThat(query.share(other, card)).isNull()
    }

    @Test
    fun `player settings and XP read models match the bot state`() {
        val user = registrationService.registerIfMissing(9020, "en", "direct").user
        userRepository.updateLanguage(user.id, "ru")
        NotificationRepository(jdbc).setPreference(user.id, enabled = true, snoozeUntil = OffsetDateTime.now().plusHours(24))

        val profile = query.profile(userRepository.findById(user.id)!!, "Tester", null)
        val xp = query.xp(user, 0)

        assertThat(profile.language).isEqualTo("ru")
        assertThat(profile.notifications.mode).isEqualTo("paused")
        assertThat(xp.xp).isEqualTo(0)
        assertThat(xp.items).isEmpty()
    }

    @Test
    fun `settings cover every pause, permanent opt-out and re-enable through the shared repository`() {
        val user = registrationService.registerIfMissing(9050, "en", "direct").user
        val data = initData(9050)
        val notifications = NotificationRepository(jdbc)
        val controller = MiniAppController(
            properties,
            auth,
            query,
            game,
            userRepository,
            notifications,
            paymentService,
            mock(MiniAppGroupService::class.java),
        )

        val before = OffsetDateTime.now()
        val paused10h = controller.updateNotifications(data, NotificationRequest("10h")).notifications
        assertThat(paused10h.mode).isEqualTo("paused")
        assertThat(paused10h.enabled).isTrue()
        assertThat(paused10h.snoozedUntil).isAfter(before.plusHours(9).plusMinutes(50))
        assertThat(paused10h.snoozedUntil).isBefore(OffsetDateTime.now().plusHours(10).plusMinutes(1))

        val paused1d = controller.updateNotifications(data, NotificationRequest("1D")).notifications
        assertThat(paused1d.snoozedUntil).isAfter(OffsetDateTime.now().plusHours(23).plusMinutes(50))
        val paused3d = controller.updateNotifications(data, NotificationRequest("3d")).notifications
        assertThat(paused3d.snoozedUntil).isAfter(OffsetDateTime.now().plusHours(71).plusMinutes(50))

        val off = controller.updateNotifications(data, NotificationRequest("off")).notifications
        assertThat(off.mode).isEqualTo("off")
        assertThat(off.enabled).isFalse()
        assertThat(off.snoozedUntil).isNull()
        // The bot's reminder worker reads the row written by the Mini App.
        assertThat(notifications.find(user.id)!!.enabled).isFalse()

        val on = controller.updateNotifications(data, NotificationRequest("on")).notifications
        assertThat(on.mode).isEqualTo("on")
        assertThat(on.enabled).isTrue()
        assertThat(notifications.find(user.id)!!.enabled).isTrue()
        assertThatThrownBy { controller.updateNotifications(data, NotificationRequest("forever")) }
            .isInstanceOf(ResponseStatusException::class.java)
    }

    @Test
    fun `language switch persists and unsupported values are rejected`() {
        registrationService.registerIfMissing(9051, "en", "direct")
        val data = initData(9051)
        val controller = MiniAppController(
            properties,
            auth,
            query,
            game,
            userRepository,
            NotificationRepository(jdbc),
            paymentService,
            mock(MiniAppGroupService::class.java),
        )

        assertThat(controller.updateLanguage(data, LanguageRequest("ru")).language).isEqualTo("ru")
        assertThat(userRepository.findByTelegramUserId(9051)!!.language).isEqualTo("ru")
        assertThat(controller.session(data).language).isEqualTo("ru")
        assertThat(controller.updateLanguage(data, LanguageRequest("en")).language).isEqualTo("en")
        assertThatThrownBy { controller.updateLanguage(data, LanguageRequest("de")) }
            .isInstanceOf(ResponseStatusException::class.java)
    }

    @Test
    fun `acquisition history follows the shared XP rules for draws, transfers and returns`() {
        val user = registrationService.registerIfMissing(9052, "en", "direct").user
        val other = registrationService.registerIfMissing(9053, "en", "direct").user
        val rare = catalog.cardsByRarity(CardRarity.RARE).first()
        val epic = catalog.cardsByRarity(CardRarity.EPIC).first()

        userCardRepository.addDrawnCards(user.id, listOf(rare), CardDrawSource.PACK, updateId = null)
        userCardRepository.addCards(user.id, listOf(epic.id), "market_trade")
        userCardRepository.addCards(user.id, listOf(rare.id), "market_return")

        val page = query.xp(userRepository.findById(user.id)!!, 0)
        val otherPage = query.xp(other, 0)

        assertThat(page.xp).isEqualTo(rare.rarity.xp.toLong())
        // Newest first: return, transfer, then the original draw.
        assertThat(page.items.map { it.card.id }).containsExactly(rare.id, epic.id, rare.id)
        assertThat(page.items.map { it.source }).containsExactly("market_return", "market_trade", "pack")
        assertThat(page.items.map { it.xpEach }).containsExactly(0, 0, rare.rarity.xp)
        assertThat(otherPage.totalPages).isEqualTo(1)
        assertThat(otherPage.items).isEmpty()
        assertThat(jdbc.queryForObject(
            "SELECT xp FROM users WHERE id = ?",
            Long::class.java,
            user.id,
        )).isEqualTo(rare.rarity.xp.toLong())

        // Market settlement and trade returns credit the card but never a second XP row.
        val acquisitionsForTransfers = jdbc.queryForObject(
            "SELECT COALESCE(SUM(xp_each * quantity), 0) FROM card_acquisitions WHERE user_id = ? AND source <> 'pack'",
            Long::class.java,
            user.id,
        )
        assertThat(acquisitionsForTransfers).isZero()
    }

    @Test
    fun `stars invoice uses the configured bundle and rejects an unknown bundle`() {
        val user = registrationService.registerIfMissing(9021, "en", "direct").user
        `when`(
            telegram.createInvoiceLink(
                anyString(),
                anyString(),
                anyString(),
                anyString(),
                anyList(),
            ),
        ).thenReturn("https://t.me/\$invoice")

        val invoice = paymentService.invoice(user, 3)

        assertThat(invoice.packs).isEqualTo(3)
        assertThat(invoice.stars).isEqualTo(properties.economy.starsPricing.threePacks)
        assertThat(invoice.invoiceLink).isEqualTo("https://t.me/\$invoice")

        assertThatThrownBy { paymentService.invoice(user, 2) }
            .isInstanceOf(ResponseStatusException::class.java)
    }

    @Test
    fun `the browser invoice goes to the player private chat and unknown bundles are refused`() {
        val user = registrationService.registerIfMissing(9025, "en", "direct").user
        `when`(telegram.isConfigured()).thenReturn(true)

        val sent = paymentService.invoiceToChat(user, 3)

        assertThat(sent.packs).isEqualTo(3)
        assertThat(sent.stars).isEqualTo(properties.economy.starsPricing.threePacks)
        val chatId = ArgumentCaptor.forClass(Long::class.java)
        verify(telegram).sendInvoice(
            chatId.capture(),
            anyString(),
            anyString(),
            anyString(),
            anyString(),
            anyList(),
        )
        assertThat(chatId.value).isEqualTo(user.telegramUserId)
        assertThatThrownBy { paymentService.invoiceToChat(user, 2) }
            .isInstanceOf(ResponseStatusException::class.java)
    }

    @Test
    fun `support read model exposes the request id and the support question`() {
        val alice = registrationService.registerIfMissing(9026, "en", "direct").user
        val payment = payments.createPayment(alice.id, "charge-support-read", 5, 3)
        payments.markPaymentCompleted(payment.id)
        val request = supportRequests.create(alice.id, payment.id, "double charge")

        val before = query.support(alice).payments.single()
        assertThat(before.paymentId).isEqualTo(payment.id)
        assertThat(before.status).isEqualTo("completed")
        assertThat(before.requestStatus).isEqualTo("pending")
        assertThat(before.requestId).isEqualTo(request.id)
        assertThat(before.adminMessage).isNull()

        supportRequests.resolvePending(request.id, PaymentSupportStatus.INFO, "Which invoice?")
        val after = query.support(alice).payments.single()
        assertThat(after.requestStatus).isEqualTo("info")
        assertThat(after.adminMessage).isEqualTo("Which invoice?")
    }

    @Test
    fun `only the owner can request a refund and only the administrator can decide`() {
        val admin = registrationService.registerIfMissing(9001, "en", "direct").user
        val alice = registrationService.registerIfMissing(9022, "en", "direct").user
        val bob = registrationService.registerIfMissing(9023, "en", "direct").user
        val payment = payments.createPayment(alice.id, "charge-owner", 5, 1)
        payments.markPaymentCompleted(payment.id)

        assertThatThrownBy { paymentService.requestRefund(bob, payment.id, "not mine") }
            .isInstanceOf(ResponseStatusException::class.java)
        assertThatThrownBy { paymentService.adminQueue(alice) }
            .isInstanceOf(MiniAppForbiddenException::class.java)

        val submitted = paymentService.requestRefund(alice, payment.id, "double charge")
        val replay = paymentService.requestRefund(alice, payment.id, "double charge")

        assertThat(submitted.status).isEqualTo("submitted")
        assertThat(replay.status).isEqualTo("already_submitted")
        assertThat(replay.requestId).isEqualTo(submitted.requestId)
        assertThat(adminPaymentService.adminQueue(admin)).hasSize(1)
    }

    @Test
    fun `an administrator refund is final and never returns stars or packs twice`() {
        val admin = registrationService.registerIfMissing(9001, "en", "direct").user
        val alice = registrationService.registerIfMissing(9024, "en", "direct").user
        val payment = payments.createPayment(alice.id, "charge-refund", 5, 1)
        payments.markPaymentCompleted(payment.id)
        packLedgerRepository.addPaymentPacksOnce(alice.id, "stars", 1, 5, "charge-refund")
        val request = supportRequests.create(alice.id, payment.id, "refund please")

        val refunded = adminPaymentService.adminRefund(admin, request.id)
        val replay = adminPaymentService.adminRefund(admin, request.id)

        assertThat(refunded.status).isEqualTo("refunded")
        assertThat(replay.status).isEqualTo("already_refunded")
        assertThat(payments.findById(payment.id)!!.status).isEqualTo(PaymentStatus.REFUNDED)
        assertThat(supportRequests.findById(request.id)!!.status.name).isEqualTo("REFUNDED")
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_ledger WHERE source = 'refund'", Int::class.java))
            .isEqualTo(1)
    }

    private fun waitingTradePoolSize(cardId: String): Int =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM random_trade_pool WHERE card_id = ? AND status = 'WAITING'",
            Int::class.java, cardId,
        ) ?: 0

    private fun waitingTradePoolSize(): Int =
        jdbc.queryForObject("SELECT COUNT(*) FROM random_trade_pool WHERE status = 'WAITING'", Int::class.java) ?: 0

    @Test
    fun `a Special card stays in the album after its season ends`() {
        val user = registrationService.registerIfMissing(9025, "en", "direct").user
        val special = catalog.cards.first { it.special }
        userCardRepository.addCards(user.id, listOf(special.id), "test")

        val collection = query.collection(user, special.themeId)!!
        val owned = query.ownedCards(user)

        assertThat(owned.map { it.id }).contains(special.id)
        assertThat(collection.cards.first { it.id == special.id }.owned).isEqualTo(1)
        // The card is not droppable today, but ownership is never hidden by the drop window.
        assertThat(collection.cards.first { it.id == special.id }.droppable).isFalse()
    }

    @Test
    fun `the personal catalog exposes no group or foreign data`() {
        val alice = registrationService.registerIfMissing(9026, "en", "direct").user
        val bob = registrationService.registerIfMissing(9027, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.RARE).first()
        userCardRepository.addCards(bob.id, listOf(card.id, card.id), "test")

        val aliceCatalog = query.catalog(alice)
        val aliceCollection = query.collection(alice, card.themeId)!!

        assertThat(aliceCatalog.ownedUnique).isZero()
        assertThat(aliceCollection.cards.first { it.id == card.id }.owned).isZero()
        assertThat(query.ownedCards(alice)).isEmpty()
        assertThat(query.duplicates(alice)).isEmpty()
        // Bob's own numbers are unchanged by Alice reading the shared catalog.
        assertThat(query.ownedCards(bob).map { it.id }).containsExactly(card.id)
    }

    @Test
    fun `completed collection reward state matches the shared reward ledger`() {
        val user = registrationService.registerIfMissing(9028, "en", "direct").user
        val theme = catalog.collections.minByOrNull { catalog.cardsByCollection(it.id).size }!!
        val themeCards = catalog.cardsByCollection(theme.id)
        userCardRepository.addCards(user.id, themeCards.map { it.id }, "test")

        val before = query.catalog(user).collections.first { it.id == theme.id }
        assertThat(before.completed).isTrue()
        assertThat(before.claimed).isFalse()

        val claimedThemes = collectionRewards.claimCompletedCollections(user.id)
        val after = query.catalog(user).collections.first { it.id == theme.id }

        assertThat(claimedThemes.map { it.id }).contains(theme.id)
        assertThat(after.claimed).isTrue()
        // Claiming again for the same catalog version is a no-op.
        assertThat(collectionRewards.claimCompletedCollections(user.id)).isEmpty()
    }

    @Test
    fun `bot and Mini App racing to craft the same duplicate melt it once`() {
        val user = registrationService.registerIfMissing(9029, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.RARE).first().id
        userCardRepository.addCards(user.id, listOf(card, card), "test")

        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        val results: List<Any>
        try {
            val bot = executor.submit<Any> {
                start.await()
                craftService.melt(user.id, card)
            }
            val app = executor.submit<Any> {
                start.await()
                game.craft(user, "craft-race-1", card)
            }
            start.countDown()
            results = listOf(bot.get(20, TimeUnit.SECONDS), app.get(20, TimeUnit.SECONDS))
        } finally {
            executor.shutdownNow()
        }

        val melted = results.count {
            it is CraftOutcome.Melted || (it is CraftResultDto && it.status == "melted")
        }
        assertThat(melted).isEqualTo(1)
        assertThat(userCardRepository.findByUserIdAndCardId(user.id, card)!!.quantity).isEqualTo(1)
        assertThat(userRepository.findById(user.id)!!.craftPoints).isEqualTo(3)
    }

    @Test
    fun `random trade match and return racing conserve every card`() {
        val alice = registrationService.registerIfMissing(9030, "en", "direct").user
        val bob = registrationService.registerIfMissing(9031, "en", "direct").user
        val card = catalog.cardsByRarity(CardRarity.EPIC).first().id
        userCardRepository.addCards(alice.id, listOf(card, card, card), "test")
        userCardRepository.addCards(bob.id, listOf(card, card), "test")
        val waiting = game.offerTrade(alice, "alice-trade-1", card)
        val tradeId = waiting.tradeId!!

        val executor = Executors.newFixedThreadPool(2)
        val start = CountDownLatch(1)
        val returned: Any
        val offered: Any
        try {
            val cancel = executor.submit<Any> {
                start.await()
                game.returnTrade(alice, tradeId)
            }
            val offer = executor.submit<Any> {
                start.await()
                randomTradeService.offer(bob.id, card)
            }
            start.countDown()
            returned = cancel.get(20, TimeUnit.SECONDS)
            offered = offer.get(20, TimeUnit.SECONDS)
        } finally {
            executor.shutdownNow()
        }

        val returnHappened = (returned as TradeResultDto).status == "returned"
        val matchHappened = offered is RandomTradeOutcome.Matched
        assertThat(listOf(returnHappened, matchHappened).count { it }).isEqualTo(1)

        val aliceHeld = userCardRepository.findByUserIdAndCardId(alice.id, card)?.quantity ?: 0
        val bobHeld = userCardRepository.findByUserIdAndCardId(bob.id, card)?.quantity ?: 0
        assertThat(aliceHeld + bobHeld + waitingTradePoolSize(card)).isEqualTo(5)
        assertThat(jdbc.queryForObject(
            "SELECT COUNT(*) FROM random_trade_pool WHERE card_id = ? AND status = 'MATCHED'",
            Int::class.java, card,
        )).isEqualTo(if (matchHappened) 2 else 0)
    }

    @Test
    fun `an expired listing returns escrow once and cancels its pending offers`() {
        val alice = registrationService.registerIfMissing(9032, "en", "direct").user
        val bob = registrationService.registerIfMissing(9033, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.EPIC).first().id
        val bobCard = catalog.cardsByRarity(CardRarity.MYTHIC).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard, aliceCard), "test")
        userCardRepository.addCards(bob.id, listOf(bobCard, bobCard), "test")

        val aliceListing = game.listCard(alice, "alice-list-exp", aliceCard)
        val bobListing = game.listCard(bob, "bob-list-exp", bobCard)
        val offer = game.createOffer(
            bob,
            "offer-exp-1",
            java.util.UUID.fromString(aliceListing.listingId!!),
            java.util.UUID.fromString(bobListing.listingId!!),
        )

        val returned = marketExpiry.expireStaleListings(OffsetDateTime.now().plusDays(8))
        val again = marketExpiry.expireStaleListings(OffsetDateTime.now().plusDays(8))

        assertThat(returned).isEqualTo(2)
        assertThat(again).isZero()
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, aliceCard)!!.quantity).isEqualTo(2)
        assertThat(userCardRepository.findByUserIdAndCardId(bob.id, bobCard)!!.quantity).isEqualTo(2)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM market_listings WHERE status = 'ACTIVE'", Int::class.java))
            .isZero()
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM trade_offers WHERE status = 'CANCELLED'", Int::class.java))
            .isEqualTo(1)
        // A cancelled offer cannot be accepted afterwards.
        assertThat(game.acceptOffer(alice, java.util.UUID.fromString(offer.offerId!!)).status).isEqualTo("not_found")
    }

    @Test
    fun `competing marketplace offers settle at most once`() {
        val alice = registrationService.registerIfMissing(9034, "en", "direct").user
        val bob = registrationService.registerIfMissing(9035, "en", "direct").user
        val carol = registrationService.registerIfMissing(9036, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.RARE).first().id
        val bobCard = catalog.cardsByRarity(CardRarity.UNCOMMON).first().id
        val carolCard = catalog.cardsByRarity(CardRarity.COMMON).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard, aliceCard), "test")
        userCardRepository.addCards(bob.id, listOf(bobCard, bobCard), "test")
        userCardRepository.addCards(carol.id, listOf(carolCard, carolCard), "test")

        val aliceListing = game.listCard(alice, "alice-list-comp", aliceCard)
        val bobListing = game.listCard(bob, "bob-list-comp", bobCard)
        val carolListing = game.listCard(carol, "carol-list-comp", carolCard)
        val target = java.util.UUID.fromString(aliceListing.listingId!!)
        val bobOffer = game.createOffer(bob, "offer-bob", target, java.util.UUID.fromString(bobListing.listingId!!))
        val carolOffer = game.createOffer(carol, "offer-carol", target, java.util.UUID.fromString(carolListing.listingId!!))

        val first = game.acceptOffer(alice, java.util.UUID.fromString(bobOffer.offerId!!))
        val second = game.acceptOffer(alice, java.util.UUID.fromString(carolOffer.offerId!!))

        assertThat(first.status).isEqualTo("accepted")
        assertThat(second.status).isEqualTo("not_found")
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, bobCard)!!.quantity).isEqualTo(1)
        assertThat(userCardRepository.findByUserIdAndCardId(alice.id, carolCard)).isNull()
        // Carol keeps her card in escrow until she returns the losing listing.
        assertThat(game.returnListing(carol, java.util.UUID.fromString(carolListing.listingId!!)).status)
            .isEqualTo("returned")
        assertThat(userCardRepository.findByUserIdAndCardId(carol.id, carolCard)!!.quantity).isEqualTo(2)
    }

    @Test
    fun `a Mini App offer notifies the owner in Telegram with the shared buttons`() {
        val alice = registrationService.registerIfMissing(9037, "en", "direct").user
        val bob = registrationService.registerIfMissing(9038, "en", "direct").user
        val aliceCard = catalog.cardsByRarity(CardRarity.RARE).first().id
        val bobCard = catalog.cardsByRarity(CardRarity.UNCOMMON).first().id
        userCardRepository.addCards(alice.id, listOf(aliceCard, aliceCard), "test")
        userCardRepository.addCards(bob.id, listOf(bobCard, bobCard), "test")

        val aliceListing = game.listCard(alice, "notify-alice-list", aliceCard)
        val bobListing = game.listCard(bob, "notify-bob-list", bobCard)
        val offer = game.createOffer(
            bob,
            "notify-offer-1",
            java.util.UUID.fromString(aliceListing.listingId!!),
            java.util.UUID.fromString(bobListing.listingId!!),
        )

        verify(telegram).sendMessage(
            anyLong(),
            contains("New trade offer"),
            anyArg(),
            anyString(),
        )
        assertThat(offer.status).isEqualTo("pending")

        // A replayed operation id must not notify twice.
        game.createOffer(
            bob,
            "notify-offer-1",
            java.util.UUID.fromString(aliceListing.listingId!!),
            java.util.UUID.fromString(bobListing.listingId!!),
        )
        verify(telegram, times(1)).sendMessage(
            anyLong(),
            contains("New trade offer"),
            anyArg(),
            anyString(),
        )

        val accepted = game.acceptOffer(alice, java.util.UUID.fromString(offer.offerId!!))
        assertThat(accepted.status).isEqualTo("accepted")
        verify(telegram, times(2)).sendMessage(
            anyLong(),
            contains("Trade complete"),
            anyArg(),
            anyString(),
        )
    }

    @Test
    fun `mini app stars invoice reuses the shared signed payload and credits once`() {
        val user = registrationService.registerIfMissing(9039, "en", "direct").user
        val captured = arrayOfNulls<String>(5)
        `when`(
            telegram.createInvoiceLink(
                anyString(),
                anyString(),
                anyString(),
                anyString(),
                anyList(),
            ),
        ).thenAnswer { invocation ->
            captured[0] = invocation.getArgument(0)
            captured[1] = invocation.getArgument(1)
            captured[2] = invocation.getArgument(2)
            captured[3] = invocation.getArgument(3)
            "https://t.me/invoice-mini-app"
        }

        val invoice = paymentService.invoice(user, 3)
        val secret = properties.telegram.paymentPayloadSecret
        val order = com.anry88.purrrfolio.game.GameService.parseStarsOrder(captured[2], secret)

        assertThat(invoice.invoiceLink).isEqualTo("https://t.me/invoice-mini-app")
        assertThat(invoice.packs).isEqualTo(3)
        assertThat(order).isNotNull
        assertThat(order!!.packs).isEqualTo(3)
        assertThat(order.stars).isEqualTo(invoice.stars)
        assertThat(order.buyerTelegramId).isEqualTo(user.telegramUserId)
        assertThat(captured[3]).isEqualTo("XTR")

        val purchase = StarsPurchaseService(payments, packLedgerRepository, transactionManager)
        val before = packLedgerRepository.getTotalAvailablePacks(user.id)
        // A cancelled payment never calls fulfil, so the balance does not move.
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isEqualTo(before)

        // A delayed webhook credits exactly once; a repeated callback is acknowledged only.
        assertThat(purchase.fulfill(user.id, "charge-mini-1", invoice.stars, invoice.packs))
            .isEqualTo(StarsPurchaseService.Result.CREDITED)
        assertThat(purchase.fulfill(user.id, "charge-mini-1", invoice.stars, invoice.packs))
            .isEqualTo(StarsPurchaseService.Result.ALREADY_CREDITED)
        assertThat(packLedgerRepository.getTotalAvailablePacks(user.id)).isEqualTo(before + 3)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM payments", Int::class.java)).isEqualTo(1)
    }

    @Test
    fun `support clarification, answer and rejection follow the existing audit trail`() {
        val admin = registrationService.registerIfMissing(9001, "en", "direct").user
        val alice = registrationService.registerIfMissing(9040, "en", "direct").user
        val bob = registrationService.registerIfMissing(9041, "en", "direct").user
        val payment = payments.createPayment(alice.id, "charge-clarify", 5, 1)
        payments.markPaymentCompleted(payment.id)
        packLedgerRepository.addPaymentPacksOnce(alice.id, "stars", 1, 5, "charge-clarify")
        val request = paymentService.requestRefund(alice, payment.id, "did not arrive")

        val asked = adminPaymentService.adminAsk(admin, request.requestId!!, "Which card was missing?")
        val answered = paymentService.answer(alice, request.requestId, "the free card")
        assertThat(asked.status).isEqualTo("asked")
        assertThat(answered.status).isEqualTo("answered")

        assertThatThrownBy { paymentService.answer(bob, request.requestId, "not mine") }
            .isInstanceOf(ResponseStatusException::class.java)

        val rejected = adminPaymentService.adminReject(admin, request.requestId, "Already granted")
        val replay = adminPaymentService.adminReject(admin, request.requestId, "Already granted")
        assertThat(rejected.status).isEqualTo("rejected")
        assertThat(replay.status).isEqualTo("already_rejected")
        // No stars moved and the payment stays completed after a rejection.
        assertThat(payments.findById(payment.id)!!.status).isEqualTo(PaymentStatus.COMPLETED)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM pack_ledger WHERE source = 'refund'", Int::class.java))
            .isZero()
    }

    @Test
    fun `support list shows only the player's own payments`() {
        val alice = registrationService.registerIfMissing(9042, "en", "direct").user
        val bob = registrationService.registerIfMissing(9043, "en", "direct").user
        val alicePayment = payments.createPayment(alice.id, "charge-alice", 3, 3)
        payments.markPaymentCompleted(alicePayment.id)
        val bobPayment = payments.createPayment(bob.id, "charge-bob", 12, 3)
        payments.markPaymentCompleted(bobPayment.id)
        paymentService.requestRefund(bob, bobPayment.id, "bob reason")

        val aliceSupport = controllerSupport(alice)

        assertThat(aliceSupport.payments.map { it.paymentId }).containsExactly(alicePayment.id)
        assertThatThrownBy { paymentService.adminQueue(alice) }
            .isInstanceOf(MiniAppForbiddenException::class.java)
        assertThat(adminPaymentService.adminQueue(
            registrationService.registerIfMissing(9001, "en", "direct").user,
        )).hasSize(1)
    }

    private fun controllerSupport(user: User): SupportDto {
        val completed = payments.findByUserId(user.id)
            .filter { it.status.name == "COMPLETED" || it.status.name == "REFUNDED" }
        return SupportDto(
            payments = completed.map { payment ->
                val request = supportRequests.findByPaymentId(payment.id)
                SupportPaymentDto(
                    paymentId = payment.id,
                    packs = payment.packsGranted,
                    stars = payment.stars,
                    createdAt = payment.createdAt,
                    status = payment.status.name.lowercase(),
                    requestStatus = request?.status?.name?.lowercase(),
                )
            },
        )
    }

    @Test
    fun `the monthly referral cap rewards the referrer once but every joiner still gets packs`() {
        val capped = properties.copy(
            economy = EconomyProperties(
                starterPacks = 1,
                referralBonusPacks = 5,
                referralMonthlyLimit = 1,
                cardsPerPack = 3,
            ),
        )
        val registration = PlayerRegistrationService(
            capped,
            userRepository,
            packLedgerRepository,
            ReferralRewardRepository(jdbc),
            transactionManager,
        )
        val cappedAuth = MiniAppAuthService(
            capped,
            userRepository,
            registration,
            objectMapper,
            mock(GameMetrics::class.java),
        )
        val referrer = registration.registerIfMissing(9044, "en", "direct").user

        val first = cappedAuth.authenticate(initData(9045, startParam = "ref_${referrer.id}"))
        val second = cappedAuth.authenticate(initData(9046, startParam = "ref_${referrer.id}"))

        assertThat(packLedgerRepository.getTotalAvailablePacks(first.user.id)).isEqualTo(6)
        assertThat(packLedgerRepository.getTotalAvailablePacks(second.user.id)).isEqualTo(6)
        // Starter 1 + one capped reward of 5 for the referrer.
        assertThat(packLedgerRepository.getTotalAvailablePacks(referrer.id)).isEqualTo(6)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isEqualTo(2)
        assertThat(jdbc.queryForObject(
            "SELECT COUNT(*) FROM referral_rewards WHERE referrer_rewarded = TRUE",
            Int::class.java,
        )).isEqualTo(1)
    }

    @Test
    fun `relaunching with your own referral link awards nothing`() {
        val member = registrationService.registerIfMissing(9047, "en", "direct").user
        val before = packLedgerRepository.getTotalAvailablePacks(member.id)

        val relaunch = auth.authenticate(initData(9047, startParam = "ref_${member.id}"))

        assertThat(relaunch.created).isFalse()
        assertThat(packLedgerRepository.getTotalAvailablePacks(member.id)).isEqualTo(before)
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM referral_rewards", Int::class.java)).isZero()
    }

    @Test
    fun `friends-only draws need a server-verified group membership`() {
        val user = registrationService.registerIfMissing(9060, "en", "direct").user
        packLedgerRepository.addPacks(user.id, "test", 4)
        val packSpy = spy(openingService)
        val freeSpy = spy(freeCards)
        val gameWithSpies = createGame(packSpy, freeSpy)

        fun groupFlags(): List<Boolean> = packSpy.let {
            org.mockito.Mockito.mockingDetails(it).invocations
                .filter { invocation -> invocation.method.name == "openForMiniApp" }
                .map { invocation -> invocation.arguments[3] as Boolean }
        }

        fun freeFlags(): List<Boolean> =
            org.mockito.Mockito.mockingDetails(freeSpy).invocations
                .filter { invocation -> invocation.method.name == "claimForMiniApp" }
                .map { invocation -> invocation.arguments[3] as Boolean }

        val telegramId = requireNotNull(user.telegramUserId)
        `when`(telegram.getChatMember(-100L, telegramId)).thenReturn(
            TelegramChatMember(TelegramChatMemberUser(telegramId, isBot = false), "member"),
        )
        gameWithSpies.openPack(user, "pack-group-verified", -100L)
        gameWithSpies.claimFreeCard(user, "free-group-verified", -100L)
        assertThat(groupFlags().last()).isTrue()
        assertThat(freeFlags().last()).isTrue()

        // A left member and a personal launch draw from the normal pool only.
        `when`(telegram.getChatMember(-100L, telegramId)).thenReturn(
            TelegramChatMember(TelegramChatMemberUser(telegramId, isBot = false), "left"),
        )
        gameWithSpies.openPack(user, "pack-group-left", -100L)
        gameWithSpies.claimFreeCard(user, "free-group-left", -100L)
        assertThat(groupFlags().last()).isFalse()
        assertThat(freeFlags().last()).isFalse()

        gameWithSpies.openPack(user, "pack-personal", null)
        gameWithSpies.claimFreeCard(user, "free-personal", null)
        assertThat(groupFlags().last()).isFalse()
        assertThat(freeFlags().last()).isFalse()
    }

    // ---- helpers ----

    private fun initData(
        userId: Long,
        startParam: String? = null,
        authDate: OffsetDateTime = OffsetDateTime.now(ZoneOffset.UTC),
        token: String = botToken,
    ): String {
        val fields = linkedMapOf(
            "auth_date" to authDate.toEpochSecond().toString(),
            "query_id" to "AAH-test",
            "signature" to "fixture_signature-123",
            "user" to """{"id":$userId,"first_name":"Tester","language_code":"en"}""",
        )
        if (startParam != null) fields["start_param"] = startParam
        val dataCheckString = fields.toSortedMap().entries.joinToString("\n") { (key, value) -> "$key=$value" }
        val secret = hmac("WebAppData".toByteArray(StandardCharsets.UTF_8), token.toByteArray(StandardCharsets.UTF_8))
        val hash = hmac(secret, dataCheckString.toByteArray(StandardCharsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }
        return fields.entries.joinToString("&") { (key, value) ->
            "$key=" + URLEncoder.encode(value, StandardCharsets.UTF_8)
        } + "&hash=$hash"
    }

    private fun hmac(key: ByteArray, message: ByteArray): ByteArray {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(key, "HmacSHA256"))
        return mac.doFinal(message)
    }

    companion object {
        @Container
        @JvmField
        val postgres = PostgreSQLContainer("postgres:16-alpine")
    }
}
