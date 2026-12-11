package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.config.WebProperties
import com.anry88.purrrfolio.game.PlayerRegistrationResult
import com.anry88.purrrfolio.game.PlayerRegistrationService
import com.anry88.purrrfolio.miniapp.MiniAppGameService
import com.anry88.purrrfolio.miniapp.CardDto
import com.anry88.purrrfolio.miniapp.ChatInvoiceDto
import com.anry88.purrrfolio.miniapp.CraftResultDto
import com.anry88.purrrfolio.miniapp.CraftStateDto
import com.anry88.purrrfolio.miniapp.FreeCardResultDto
import com.anry88.purrrfolio.miniapp.MarketActionResultDto
import com.anry88.purrrfolio.miniapp.MarketDto
import com.anry88.purrrfolio.miniapp.MarketPageDto
import com.anry88.purrrfolio.miniapp.MiniAppPaymentService
import com.anry88.purrrfolio.miniapp.MiniAppQueryService
import com.anry88.purrrfolio.miniapp.PackOpenDto
import com.anry88.purrrfolio.miniapp.ProfileDto
import com.anry88.purrrfolio.miniapp.ShopDto
import com.anry88.purrrfolio.miniapp.ShareDto
import com.anry88.purrrfolio.miniapp.StarsBundleDto
import com.anry88.purrrfolio.miniapp.SupportDto
import com.anry88.purrrfolio.miniapp.SupportPaymentDto
import com.anry88.purrrfolio.miniapp.SupportResultDto
import com.anry88.purrrfolio.miniapp.TradeResultDto
import com.anry88.purrrfolio.miniapp.TradeStateDto
import com.anry88.purrrfolio.miniapp.XpPageDto
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.observability.GameMetrics
import com.anry88.purrrfolio.repository.NotificationRepository
import com.anry88.purrrfolio.repository.UserRepository
import jakarta.servlet.http.Cookie
import org.hamcrest.Matchers.containsString
import org.hamcrest.Matchers.not
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.stubbing.Answer
import org.mockito.Mockito.times
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.header
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import java.time.OffsetDateTime
import java.util.UUID

class WebApiControllerTest {

    private var activeRecord: WebSessionRecord? = null
    private val registration = mock(PlayerRegistrationService::class.java)
    private val sessions = mock(WebSessionRepository::class.java, Answer { invocation ->
        when (invocation.method.name) {
            "create" -> UUID.randomUUID()
            "findActive" -> activeRecord
            "revoke" -> true
            else -> null
        }
    })
    private val users = mock(UserRepository::class.java)
    private val notifications = mock(NotificationRepository::class.java)
    private val passwords = mock(WebPasswordService::class.java)
    private val query = mock(MiniAppQueryService::class.java)
    private val game = mock(MiniAppGameService::class.java)
    private val paymentService = mock(MiniAppPaymentService::class.java)

    private val properties = PurrrfolioProperties(
        publicBaseUrl = "https://purrrfolio.example",
        telegram = TelegramProperties(botToken = WebLoginTestData.BOT_TOKEN, botUsername = "PurrrfolioBot"),
        web = WebProperties(enabled = true),
    )
    private val auth = WebAuthService(
        properties = properties,
        users = users,
        registration = registration,
        sessions = sessions,
        metrics = mock(GameMetrics::class.java),
    )
    private val mvc: MockMvc = MockMvcBuilders
        .standaloneSetup(WebApiController(properties, auth, WebRateLimiter(), query, game, paymentService, users, notifications, passwords))
        .build()

    private val user = User(
        id = 1,
        telegramUserId = 7001,
        language = "en",
        lastFreePackOpenedAt = null,
        lastFreeCardAt = null,
        craftPoints = 0,
        registrationSource = "direct",
        availablePacks = 3,
        createdAt = OffsetDateTime.now(),
        updatedAt = OffsetDateTime.now(),
    )
    private val rawToken = "raw-session-token"
    private val csrf = auth.csrfToken(rawToken)

    private fun givenSession() {
        `when`(users.findById(1)).thenReturn(user)
        activeRecord = WebSessionRecord(
            id = UUID.randomUUID(),
            userId = 1,
            tokenHash = WebLoginTestData.sha256Hex(rawToken),
            csrfHash = WebLoginTestData.sha256Hex(csrf),
            firstName = "Web",
            username = "webplayer",
            lastSeenAt = OffsetDateTime.now(),
            idleExpiresAt = OffsetDateTime.now().plusDays(7),
            absoluteExpiresAt = OffsetDateTime.now().plusDays(30),
        )
    }

    @Test
    fun `session without a cookie is unauthorized`() {
        mvc.perform(get("/api/web/session"))
            .andExpect(status().isUnauthorized)
    }

    @Test
    fun `session returns the profile and its csrf token`() {
        givenSession()
        `when`(query.profile(user, "Web", "webplayer"))
            .thenReturn(mock(ProfileDto::class.java))

        mvc.perform(get("/api/web/session").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.csrfToken").value(csrf))
    }

    @Test
    fun `xp history uses the authenticated player and browser page size`() {
        mvc.perform(get("/api/web/xp")).andExpect(status().isUnauthorized)
        givenSession()
        `when`(query.xp(user, 2, properties.web.pageSize)).thenReturn(XpPageDto(32, 2, 3, emptyList()))

        mvc.perform(get("/api/web/xp?page=2").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.xp").value(32))
            .andExpect(jsonPath("$.page").value(2))
    }

    @Test
    fun `browser sharing uses shared ownership checks and returns a card referral link`() {
        givenSession()
        val card = mock(CardDto::class.java)
        `when`(card.id).thenReturn("sleepy")
        `when`(query.share(user, "sleepy")).thenReturn(ShareDto(card, "unused", "unused", "unused", "unused"))
        val cookie = Cookie(WebAuthService.COOKIE_NAME, rawToken)

        mvc.perform(get("/api/web/cards/sleepy/share").cookie(cookie))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.url").value("https://purrrfolio.example/web/share/sleepy?ref=ref_1"))
        mvc.perform(get("/api/web/cards/other/share").cookie(cookie)).andExpect(status().isNotFound)
    }

    @Test
    fun `disabling reminders requires csrf and updates the shared preference`() {
        givenSession()
        `when`(query.profile(user, "Web", "webplayer")).thenReturn(mock(ProfileDto::class.java))
        val request = patch("/api/web/me/notifications")
            .header("Origin", "https://purrrfolio.example")
            .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken), Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
            .contentType(MediaType.APPLICATION_JSON)
            .content("""{"mode":"off"}""")

        mvc.perform(request).andExpect(status().isForbidden)
        mvc.perform(request.header(WebAuthService.CSRF_HEADER, csrf)).andExpect(status().isOk)
        verify(notifications).setPreference(user.id, false, null)
    }

    @Test
    fun `login from an untrusted origin is refused`() {
        mvc.perform(
            post("/api/web/session")
                .header("Origin", "https://evil.example")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("id", "7001"),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `the telegram widget gets a secure http-only cookie`() {
        val player = user
        `when`(users.findByTelegramUserId(7001)).thenReturn(player)
        val signed = WebLoginTestData.params(id = 7001, firstName = "Web", username = "webplayer")
        val request = post("/api/web/session")
            .header("Origin", "https://purrrfolio.example")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        signed.forEach { (key, value) -> request.param(key, value) }
        mvc.perform(request)
            .andExpect(status().isSeeOther)
            .andExpect(header().string("Location", "/web/#/home"))
            .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
            .andExpect(header().string("Set-Cookie", containsString("Secure")))
            .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")))
    }

    @Test
    fun `a plain http origin gets cookies without the secure flag`() {
        val local = PurrrfolioProperties(
            publicBaseUrl = "http://localhost:8080",
            telegram = TelegramProperties(botToken = WebLoginTestData.BOT_TOKEN, botUsername = "PurrrfolioBot"),
            web = WebProperties(enabled = true),
        )
        val localAuth = WebAuthService(
            properties = local,
            users = users,
            registration = registration,
            sessions = sessions,
            metrics = mock(GameMetrics::class.java),
        )
        val localMvc = MockMvcBuilders
            .standaloneSetup(WebApiController(local, localAuth, WebRateLimiter(), query, game, paymentService, users, notifications, passwords))
            .build()
        `when`(users.findByTelegramUserId(7001)).thenReturn(user)
        val signed = WebLoginTestData.params(id = 7001, firstName = "Web", username = "webplayer")
        val request = post("/api/web/session")
            .header("Origin", "http://localhost:8080")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        signed.forEach { (key, value) -> request.param(key, value) }

        localMvc.perform(request)
            .andExpect(status().isSeeOther)
            .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
            .andExpect(header().string("Set-Cookie", not(containsString("Secure"))))
    }

    @Test
    fun `mutations need the csrf header`() {
        givenSession()

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://purrrfolio.example")
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `mutations from another origin are refused`() {
        givenSession()

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://evil.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isForbidden)
    }

    @Test
    fun `pack opening passes a web-prefixed operation id to the shared service`() {
        givenSession()
        `when`(game.openPack(user, "web:operation-1234")).thenReturn(PackOpenDto(status = "opened"))

        mvc.perform(
            post("/api/web/pack")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isOk)

        verify(game).openPack(user, "web:operation-1234")
    }

    @Test
    fun `free card claim passes a web-prefixed operation id to the shared service`() {
        givenSession()
        `when`(game.claimFreeCard(user, "web:operation-1234"))
            .thenReturn(FreeCardResultDto(status = "wait"))

        mvc.perform(
            post("/api/web/freecard")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("wait"))

        verify(game).claimFreeCard(user, "web:operation-1234")
    }

    @Test
    fun `the same pack operation retried returns the stored opening`() {
        givenSession()
        val opened = PackOpenDto(
            status = "opened",
            cards = listOf(
                CardDto(
                    id = "sleepy", name = "Sleepy", collectionId = "cozy", collectionName = "Cozy",
                    rarity = "common", rarityLabel = "Common", rarityEmoji = "🌙",
                    image = "/assets/cards/sleepy.png", special = false, limited = false,
                    event = null, owned = 1, droppable = true,
                ),
            ),
            newCardIds = listOf("sleepy"),
            remainingPacks = 2,
        )
        `when`(game.openPack(user, "web:operation-1234")).thenReturn(opened)

        repeat(2) {
            mvc.perform(
                post("/api/web/pack")
                    .header("Origin", "https://purrrfolio.example")
                    .header(WebAuthService.CSRF_HEADER, csrf)
                    .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                    .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""{"operationId":"operation-1234"}"""),
            ).andExpect(status().isOk)
                .andExpect(jsonPath("$.cards[0].id").value("sleepy"))
                .andExpect(jsonPath("$.remainingPacks").value(2))
        }

        verify(game, times(2)).openPack(user, "web:operation-1234")
    }

    private fun emptyMarket() = MarketDto(
        myListings = emptyList(),
        duplicates = emptyList(),
        browse = MarketPageDto(page = 1, totalPages = 3, items = emptyList()),
        incomingOffers = emptyList(),
        outgoingOffers = emptyList(),
    )

    @Test
    fun `shop bundles come from the shared service`() {
        givenSession()
        `when`(query.shop(user)).thenReturn(
            ShopDto(
                currency = "XTR",
                bundles = listOf(StarsBundleDto(1, 25), StarsBundleDto(10, 200)),
                availablePacks = 4,
            ),
        )

        mvc.perform(get("/api/web/shop").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.currency").value("XTR"))
            .andExpect(jsonPath("$.availablePacks").value(4))
            .andExpect(jsonPath("$.bundles[1].stars").value(200))

        verify(query).shop(user)
    }

    @Test
    fun `buying packs sends the Stars invoice to the player chat`() {
        givenSession()
        `when`(paymentService.invoiceToChat(user, 3)).thenReturn(ChatInvoiceDto(packs = 3, stars = 75))

        mvc.perform(
            post("/api/web/shop/invoice")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"packs":3}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.packs").value(3))
            .andExpect(jsonPath("$.stars").value(75))

        mvc.perform(
            post("/api/web/shop/invoice")
                .header("Origin", "https://purrrfolio.example")
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"packs":3}"""),
        ).andExpect(status().isForbidden)

        verify(paymentService, times(1)).invoiceToChat(user, 3)
    }

    @Test
    fun `support state comes from the shared service with the request id`() {
        givenSession()
        `when`(query.support(user)).thenReturn(
            SupportDto(
                payments = listOf(
                    SupportPaymentDto(
                        paymentId = 5,
                        packs = 3,
                        stars = 75,
                        createdAt = OffsetDateTime.now(),
                        status = "completed",
                        requestStatus = "info",
                        requestId = 11,
                        adminMessage = "Which invoice?",
                    ),
                ),
            ),
        )

        mvc.perform(get("/api/web/support").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.payments[0].paymentId").value(5))
            .andExpect(jsonPath("$.payments[0].requestId").value(11))
            .andExpect(jsonPath("$.payments[0].adminMessage").value("Which invoice?"))

        verify(query).support(user)
    }

    @Test
    fun `a refund request passes the payment id and reason`() {
        givenSession()
        `when`(paymentService.requestRefund(user, 5, "double charge"))
            .thenReturn(SupportResultDto(status = "submitted", requestId = 11))

        mvc.perform(
            post("/api/web/support")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"paymentId":5,"reason":"double charge"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("submitted"))

        verify(paymentService).requestRefund(user, 5, "double charge")
    }

    @Test
    fun `answering support passes the request id, not the payment id`() {
        givenSession()
        `when`(paymentService.answer(user, 11, "invoice 123"))
            .thenReturn(SupportResultDto(status = "answered", requestId = 11))

        mvc.perform(
            post("/api/web/support/11/answer")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"answer":"invoice 123"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("answered"))

        verify(paymentService).answer(user, 11, "invoice 123")
    }

    @Test
    fun `the web surface has no admin queue`() {
        givenSession()

        mvc.perform(get("/api/web/admin").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isNotFound)

        verify(paymentService, times(0)).adminQueue(user)
    }

    @Test
    fun `market page comes from the shared service with the requested page`() {
        givenSession()
        `when`(query.market(user, 1)).thenReturn(emptyMarket())

        mvc.perform(get("/api/web/market?page=1").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.browse.page").value(1))
            .andExpect(jsonPath("$.browse.totalPages").value(3))

        verify(query).market(user, 1)
    }

    @Test
    fun `listing a duplicate passes a web-prefixed operation id`() {
        givenSession()
        `when`(game.listCard(user, "web:operation-1234", "sleepy"))
            .thenReturn(MarketActionResultDto(status = "listed", listingId = UUID.randomUUID().toString()))

        mvc.perform(
            post("/api/web/market/listings")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234","cardId":"sleepy"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("listed"))

        verify(game).listCard(user, "web:operation-1234", "sleepy")
    }

    @Test
    fun `a market offer passes both parsed listing ids to the shared service`() {
        givenSession()
        val target = UUID.randomUUID()
        val offered = UUID.randomUUID()
        `when`(game.createOffer(user, "web:operation-1234", target, offered))
            .thenReturn(MarketActionResultDto(status = "pending", offerId = UUID.randomUUID().toString()))

        mvc.perform(
            post("/api/web/market/offers")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """{"operationId":"operation-1234","targetListingId":"$target","offeredListingId":"$offered"}""",
                ),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("pending"))

        verify(game).createOffer(user, "web:operation-1234", target, offered)
    }

    @Test
    fun `a malformed listing id is refused before the shared service`() {
        givenSession()

        mvc.perform(
            post("/api/web/market/listings/not-a-uuid/return")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf)),
        ).andExpect(status().isBadRequest)

        verify(game, times(0)).returnListing(user, UUID.randomUUID())
    }

    @Test
    fun `accepting an offer reaches the shared service`() {
        givenSession()
        val offerId = UUID.randomUUID()
        `when`(game.acceptOffer(user, offerId))
            .thenReturn(MarketActionResultDto(status = "accepted", offerId = offerId.toString()))

        mvc.perform(
            post("/api/web/market/offers/$offerId/accept")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf)),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("accepted"))

        verify(game).acceptOffer(user, offerId)
    }

    @Test
    fun `trade state comes from the shared service`() {
        givenSession()
        `when`(query.tradeState(user)).thenReturn(TradeStateDto(duplicates = emptyList(), waiting = emptyList()))

        mvc.perform(get("/api/web/trade").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.duplicates").isArray)
            .andExpect(jsonPath("$.waiting").isArray)

        verify(query).tradeState(user)
    }

    @Test
    fun `offering a duplicate passes a web-prefixed operation id and card id`() {
        givenSession()
        `when`(game.offerTrade(user, "web:operation-1234", "sleepy"))
            .thenReturn(TradeResultDto(status = "waiting", tradeId = 5))

        mvc.perform(
            post("/api/web/trade")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234","cardId":"sleepy"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("waiting"))

        verify(game).offerTrade(user, "web:operation-1234", "sleepy")
    }

    @Test
    fun `returning a pending trade needs csrf and reaches the shared service`() {
        givenSession()
        `when`(game.returnTrade(user, 5)).thenReturn(TradeResultDto(status = "returned"))

        mvc.perform(
            post("/api/web/trade/5/return")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf)),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("returned"))

        mvc.perform(
            post("/api/web/trade/5/return")
                .header("Origin", "https://purrrfolio.example")
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)),
        ).andExpect(status().isForbidden)

        verify(game, times(1)).returnTrade(user, 5)
    }

    @Test
    fun `craft state comes from the shared service`() {
        givenSession()
        `when`(query.craftState(user)).thenReturn(CraftStateDto(craftPoints = 7, pointsPerPack = 15, packs = 0, duplicates = emptyList()))

        mvc.perform(get("/api/web/craft").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.craftPoints").value(7))
            .andExpect(jsonPath("$.pointsPerPack").value(15))

        verify(query).craftState(user)
    }

    @Test
    fun `melting a duplicate passes a web-prefixed operation id and card id`() {
        givenSession()
        `when`(game.craft(user, "web:operation-1234", "sleepy"))
            .thenReturn(CraftResultDto(status = "melted", cardId = "sleepy", gained = 1, craftPoints = 8, availablePacks = 0))

        mvc.perform(
            post("/api/web/craft")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234","cardId":"sleepy"}"""),
        ).andExpect(status().isOk)
            .andExpect(jsonPath("$.status").value("melted"))
            .andExpect(jsonPath("$.craftPoints").value(8))

        verify(game).craft(user, "web:operation-1234", "sleepy")
    }

    @Test
    fun `melting without a card id is refused before the shared service`() {
        givenSession()

        mvc.perform(
            post("/api/web/craft")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"operationId":"operation-1234","cardId":""}"""),
        ).andExpect(status().isBadRequest)

        verify(game, times(0)).craft(user, "web:operation-1234", "")
    }

    @Test
    fun `a top-level navigation cannot create a session with signed query fields`() {
        `when`(users.findByTelegramUserId(7001)).thenReturn(user)
        val signed = WebLoginTestData.params(id = 7001, firstName = "Web", username = "webplayer")
        val request = get("/api/web/session/callback")
        signed.forEach { (key, value) -> request.param(key, value) }

        mvc.perform(request)
            .andExpect(status().isNotFound)
            .andExpect(header().doesNotExist("Set-Cookie"))
    }

    @Test
    fun `a referral cookie is used when the sign-in has no ref parameter`() {
        `when`(users.findByTelegramUserId(7001)).thenReturn(null)
        `when`(registration.registerIfMissing(7001, "en", "ref_42"))
            .thenReturn(PlayerRegistrationResult(user, created = true))
        val signed = WebLoginTestData.params(id = 7001, firstName = "Web", username = "webplayer")
        val request = post("/api/web/session")
            .header("Origin", "https://purrrfolio.example")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
            .cookie(Cookie("purrrfolio_ref", "ref_42"))
        signed.forEach { (key, value) -> request.param(key, value) }

        mvc.perform(request).andExpect(status().isSeeOther)

        verify(registration).registerIfMissing(7001, "en", "ref_42")
    }

    @Test
    fun `forged Telegram data does not set a cookie`() {
        val signed = WebLoginTestData.params(id = 7001, breakHash = true)
        val request = post("/api/web/session")
            .header("Origin", "https://purrrfolio.example")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        signed.forEach { (key, value) -> request.param(key, value) }

        mvc.perform(request)
            .andExpect(status().isUnauthorized)
            .andExpect(header().doesNotExist("Set-Cookie"))
    }

    @Test
    fun `a card lookup returns the shared card read model or 404`() {
        givenSession()
        val card = CardDto(
            id = "sleepy", name = "Sleepy", collectionId = "cozy", collectionName = "Cozy",
            rarity = "common", rarityLabel = "Common", rarityEmoji = "🌙",
            image = "/assets/cards/sleepy.png", special = false, limited = false,
            event = null, owned = 2, droppable = true,
        )
        `when`(query.card(user, "sleepy")).thenReturn(card)

        mvc.perform(get("/api/web/cards/sleepy").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.id").value("sleepy"))
            .andExpect(jsonPath("$.owned").value(2))

        mvc.perform(get("/api/web/cards/missing").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)))
            .andExpect(status().isNotFound)
    }

    @Test
    fun `changing the shared player language needs csrf and persists`() {
        givenSession()

        mvc.perform(
            patch("/api/web/me/language")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"language":"ru"}"""),
        ).andExpect(status().isOk)

        verify(users).updateLanguage(1, "ru")
    }

    @Test
    fun `an unsupported language is rejected`() {
        givenSession()

        mvc.perform(
            patch("/api/web/me/language")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"language":"de"}"""),
        ).andExpect(status().isBadRequest)
    }

    @Test
    fun `logout clears the session cookie`() {
        givenSession()

        mvc.perform(
            delete("/api/web/session")
                .header("Origin", "https://purrrfolio.example")
                .header(WebAuthService.CSRF_HEADER, csrf)
                .cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken))
                .cookie(Cookie(WebAuthService.CSRF_COOKIE_NAME, csrf)),
        )
            .andExpect(status().isNoContent)
            .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")))
    }

    @Test
    fun `admin and group routes do not exist on the web surface`() {
        givenSession()

        mvc.perform(
            get("/api/web/admin/queue").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)),
        ).andExpect(status().isNotFound)
        mvc.perform(
            get("/api/web/rank").cookie(Cookie(WebAuthService.COOKIE_NAME, rawToken)),
        ).andExpect(status().isNotFound)
    }
}
