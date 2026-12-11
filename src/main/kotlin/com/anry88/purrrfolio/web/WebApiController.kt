package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.game.NotificationPreference
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.miniapp.CardDto
import com.anry88.purrrfolio.miniapp.ChatInvoiceDto
import com.anry88.purrrfolio.miniapp.InvoiceRequest
import com.anry88.purrrfolio.miniapp.CardOperationRequest
import com.anry88.purrrfolio.miniapp.CraftResultDto
import com.anry88.purrrfolio.miniapp.CraftStateDto
import com.anry88.purrrfolio.miniapp.CatalogDto
import com.anry88.purrrfolio.miniapp.CollectionDetailDto
import com.anry88.purrrfolio.miniapp.FreeCardAvailabilityDto
import com.anry88.purrrfolio.miniapp.FreeCardResultDto
import com.anry88.purrrfolio.miniapp.MiniAppConfigDto
import com.anry88.purrrfolio.miniapp.MiniAppGameService
import com.anry88.purrrfolio.miniapp.MiniAppPaymentService
import com.anry88.purrrfolio.miniapp.LanguageRequest
import com.anry88.purrrfolio.miniapp.MarketActionResultDto
import com.anry88.purrrfolio.miniapp.MarketDto
import com.anry88.purrrfolio.miniapp.OfferRequest
import com.anry88.purrrfolio.miniapp.MiniAppQueryService
import com.anry88.purrrfolio.miniapp.OperationRequest
import com.anry88.purrrfolio.miniapp.NotificationRequest
import com.anry88.purrrfolio.miniapp.PackOpenDto
import com.anry88.purrrfolio.miniapp.ProfileDto
import com.anry88.purrrfolio.miniapp.ShopDto
import com.anry88.purrrfolio.miniapp.SupportAnswerRequest
import com.anry88.purrrfolio.miniapp.SupportDto
import com.anry88.purrrfolio.miniapp.SupportRequest
import com.anry88.purrrfolio.miniapp.SupportResultDto
import com.anry88.purrrfolio.miniapp.TradeResultDto
import com.anry88.purrrfolio.miniapp.TradeStateDto
import com.anry88.purrrfolio.miniapp.XpPageDto
import com.anry88.purrrfolio.repository.NotificationRepository
import com.anry88.purrrfolio.repository.UserRepository
import jakarta.servlet.http.HttpServletRequest
import org.springframework.dao.DuplicateKeyException
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseCookie
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.CookieValue
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import java.net.URI
import java.util.UUID
import java.util.HexFormat
import java.time.Duration

data class WebSessionDto(
    val profile: ProfileDto,
    val csrfToken: String,
)

data class WebHomeDto(
    val profile: ProfileDto,
    val config: MiniAppConfigDto,
    val freeCard: FreeCardAvailabilityDto,
)

data class WebShareDto(val url: String)

class WebCredentialsRequest(val email: String = "", val password: String = "", val language: String? = null)

/**
 * Browser API.
 *
 * There is no game logic here: every endpoint authenticates the cookie session, applies
 * CSRF and origin checks, then calls the same `MiniAppQueryService` / `MiniAppGameService`
 * that the Mini App uses. Receipts keep a `web:` prefix so a browser operation id can
 * never collide with a Mini App one, while still using the shared receipt executor.
 * Group and admin routes do not exist on this surface.
 */
@RestController
@RequestMapping("/api/web", produces = [MediaType.APPLICATION_JSON_VALUE])
class WebApiController(
    private val properties: PurrrfolioProperties,
    private val auth: WebAuthService,
    private val rateLimiter: WebRateLimiter,
    private val query: MiniAppQueryService,
    private val game: MiniAppGameService,
    private val paymentService: MiniAppPaymentService,
    private val users: UserRepository,
    private val notifications: NotificationRepository,
    private val passwords: WebPasswordService,
) {

    @GetMapping("/session")
    fun session(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): ResponseEntity<WebSessionDto> {
        val context = auth.authenticate(token)
        return ResponseEntity.ok()
            // Refresh the readable half of the double-submit pair even if it was lost.
            .header(HttpHeaders.SET_COOKIE, csrfCookie(context.csrfToken).toString())
            .body(WebSessionDto(profile(context), context.csrfToken))
    }

    /** The browser posts the signed Telegram result from its own origin. */
    @PostMapping("/session", consumes = [MediaType.APPLICATION_FORM_URLENCODED_VALUE])
    fun login(
        @RequestParam params: Map<String, String>,
        @CookieValue(REF_COOKIE_NAME, required = false) refCookie: String?,
        @RequestHeader(HttpHeaders.USER_AGENT, required = false) userAgent: String?,
        request: HttpServletRequest,
    ): ResponseEntity<Void> {
        rateLimiter.require(
            key = "login:${clientAddress(request)}",
            limit = properties.web.loginPerMinute,
            window = ONE_MINUTE,
        )
        requireSameOrigin(request)
        return signedIn(auth.login(params.minus("ref"), params["ref"] ?: refCookie, userAgent))
    }

    @PostMapping("/session/password")
    fun passwordSignIn(@RequestBody body: WebCredentialsRequest, request: HttpServletRequest): ResponseEntity<Void> {
        val email = authenticateCredentialsRequest(body, request)
        return signedIn(passwords.signIn(email, body.password, request.getHeader(HttpHeaders.USER_AGENT)))
    }

    @PostMapping("/account")
    fun register(
        @RequestBody body: WebCredentialsRequest,
        @CookieValue(REF_COOKIE_NAME, required = false) refCookie: String?,
        request: HttpServletRequest,
    ): ResponseEntity<Void> {
        val email = authenticateCredentialsRequest(body, request)
        return signedIn(passwords.signUp(email, body.password, body.language, refCookie, request.getHeader(HttpHeaders.USER_AGENT)))
    }

    @PostMapping("/me/telegram", consumes = [MediaType.APPLICATION_FORM_URLENCODED_VALUE])
    fun connectTelegram(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        @RequestParam params: Map<String, String>,
        request: HttpServletRequest,
    ): ProfileDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        val telegram = auth.verifyTelegram(params)
        if (context.user.telegramUserId != telegram.id) {
            val attached = try {
                users.attachTelegram(context.user.id, telegram.id)
            } catch (_: DuplicateKeyException) {
                false
            }
            if (!attached) throw ResponseStatusException(HttpStatus.CONFLICT, "telegram account is already linked")
        }
        return profile(context)
    }

    @DeleteMapping("/session")
    fun logout(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
    ): ResponseEntity<Void> {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        auth.logout(token)
        return ResponseEntity.status(HttpStatus.NO_CONTENT)
            .header(HttpHeaders.SET_COOKIE, clearedCookie(WebAuthService.COOKIE_NAME).toString())
            .header(HttpHeaders.SET_COOKIE, clearedCookie(WebAuthService.CSRF_COOKIE_NAME).toString())
            .build()
    }

    @PatchMapping("/me/language")
    fun updateLanguage(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: LanguageRequest,
    ): ProfileDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        val locale = GameLocale.entries.firstOrNull { it.code == body.language.trim().lowercase() }
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "unsupported language")
        users.updateLanguage(context.user.id, locale.code)
        val fresh = users.findById(context.user.id) ?: context.user
        return query.profile(fresh, context.record.firstName, context.record.username)
    }

    @GetMapping("/home")
    fun home(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): WebHomeDto {
        val context = auth.authenticate(token)
        return WebHomeDto(profile(context), query.config(), query.freeCardAvailability(context.user))
    }

    @GetMapping("/xp")
    fun xp(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @RequestParam(defaultValue = "0") page: Int,
    ): XpPageDto = query.xp(auth.authenticate(token).user, page, properties.web.pageSize)

    @PatchMapping("/me/notifications")
    fun updateNotifications(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: NotificationRequest,
    ): ProfileDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        val preference = NotificationPreference.fromMode(body.mode)
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "unsupported notification mode")
        preference.save(notifications, context.user.id)
        return profile(context)
    }

    @GetMapping("/album")
    fun album(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): CatalogDto = query.catalog(auth.authenticate(token).user)

    @GetMapping("/cards/{cardId}")
    fun card(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @PathVariable cardId: String,
    ): CardDto {
        val context = auth.authenticate(token)
        return query.card(context.user, cardId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "unknown card")
    }

    @GetMapping("/cards/{cardId}/share")
    fun share(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @PathVariable cardId: String,
    ): WebShareDto {
        val user = auth.authenticate(token).user
        val shared = query.share(user, requireCardId(cardId))
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Card is not in the collection")
        val base = properties.publicBaseUrl.trimEnd('/')
        return WebShareDto("$base/web/share/${shared.card.id}?ref=ref_${user.id}")
    }

    @GetMapping("/album/{collectionId}")
    fun collection(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @PathVariable collectionId: String,
    ): CollectionDetailDto {
        val context = auth.authenticate(token)
        return query.collection(context.user, collectionId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "unknown collection")
    }

    @PostMapping("/pack")
    fun openPack(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: OperationRequest,
    ): PackOpenDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.openPack(context.user, webOperationId(body.operationId))
    }

    @PostMapping("/freecard")
    fun claimFreeCard(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: OperationRequest,
    ): FreeCardResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.claimFreeCard(context.user, webOperationId(body.operationId))
    }

    @GetMapping("/craft")
    fun craft(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): CraftStateDto = query.craftState(auth.authenticate(token).user)

    @PostMapping("/craft")
    fun meltDuplicate(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: CardOperationRequest,
    ): CraftResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.craft(context.user, webOperationId(body.operationId), requireCardId(body.cardId))
    }

    @GetMapping("/trade")
    fun trade(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): TradeStateDto = query.tradeState(auth.authenticate(token).user)

    @PostMapping("/trade")
    fun offerTrade(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: CardOperationRequest,
    ): TradeResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.offerTrade(context.user, webOperationId(body.operationId), requireCardId(body.cardId))
    }

    @PostMapping("/trade/{tradeId}/return")
    fun returnTrade(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @PathVariable tradeId: Long,
    ): TradeResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.returnTrade(context.user, tradeId)
    }

    @GetMapping("/market")
    fun market(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @RequestParam(defaultValue = "0") page: Int,
    ): MarketDto = query.market(auth.authenticate(token).user, page)

    @PostMapping("/market/listings")
    fun listCard(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: CardOperationRequest,
    ): MarketActionResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.listCard(context.user, webOperationId(body.operationId), requireCardId(body.cardId))
    }

    @PostMapping("/market/listings/{listingId}/return")
    fun returnListing(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @PathVariable listingId: String,
    ): MarketActionResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.returnListing(context.user, requireUuid(listingId))
    }

    @PostMapping("/market/offers")
    fun createOffer(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: OfferRequest,
    ): MarketActionResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.createOffer(
            context.user,
            webOperationId(body.operationId),
            requireUuid(body.targetListingId),
            requireUuid(body.offeredListingId),
        )
    }

    @PostMapping("/market/offers/{offerId}/accept")
    fun acceptOffer(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @PathVariable offerId: String,
    ): MarketActionResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.acceptOffer(context.user, requireUuid(offerId))
    }

    @PostMapping("/market/offers/{offerId}/reject")
    fun rejectOffer(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @PathVariable offerId: String,
    ): MarketActionResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return game.rejectOffer(context.user, requireUuid(offerId))
    }

    @GetMapping("/shop")
    fun shop(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): ShopDto = query.shop(auth.authenticate(token).user)

    @PostMapping("/shop/invoice")
    fun shopInvoice(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: InvoiceRequest,
    ): ChatInvoiceDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return paymentService.invoiceToChat(context.user, body.packs)
    }

    @GetMapping("/support")
    fun support(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
    ): SupportDto = query.support(auth.authenticate(token).user)

    @PostMapping("/support")
    fun requestRefund(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @RequestBody body: SupportRequest,
    ): SupportResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return paymentService.requestRefund(context.user, body.paymentId, body.reason)
    }

    @PostMapping("/support/{requestId}/answer")
    fun answerSupport(
        @CookieValue(WebAuthService.COOKIE_NAME, required = false) token: String?,
        @CookieValue(WebAuthService.CSRF_COOKIE_NAME, required = false) csrfCookie: String?,
        @RequestHeader(WebAuthService.CSRF_HEADER, required = false) csrf: String?,
        request: HttpServletRequest,
        @PathVariable requestId: Long,
        @RequestBody body: SupportAnswerRequest,
    ): SupportResultDto {
        val context = authenticateMutation(token, csrf, csrfCookie, request)
        return paymentService.answer(context.user, requestId, body.answer)
    }

    @ExceptionHandler(WebAuthException::class)
    fun unauthorized(): ResponseEntity<Map<String, String>> =
        ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapOf("error" to "unauthorized"))

    @ExceptionHandler(WebCsrfException::class)
    fun forbidden(): ResponseEntity<Map<String, String>> =
        ResponseEntity.status(HttpStatus.FORBIDDEN).body(mapOf("error" to "forbidden"))

    @ExceptionHandler(WebRateLimitException::class)
    fun rateLimited(error: WebRateLimitException): ResponseEntity<Map<String, String>> =
        ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
            .header(HttpHeaders.RETRY_AFTER, error.retryAfterSeconds.toString())
            .body(mapOf("error" to "rate_limited"))

    private fun authenticateMutation(
        token: String?,
        csrf: String?,
        csrfCookieValue: String?,
        request: HttpServletRequest,
    ): WebSessionContext {
        val context = auth.authenticate(token)
        rateLimiter.require(
            key = "mutate:${context.record.id}",
            limit = properties.web.mutationsPerMinute,
            window = ONE_MINUTE,
        )
        requireSameOrigin(request)
        auth.requireCsrf(context, csrf, csrfCookieValue)
        return context
    }

    private fun authenticateCredentialsRequest(body: WebCredentialsRequest, request: HttpServletRequest): String {
        requireSameOrigin(request)
        rateLimiter.require("login:${clientAddress(request)}", properties.web.loginPerMinute, ONE_MINUTE)
        val email = body.email.trim().lowercase()
        if (email.length > 254 || !EMAIL.matches(email)) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid email")
        }
        val emailKey = HexFormat.of().formatHex(TelegramLoginWidget.sha256(email))
        rateLimiter.require("email:$emailKey", properties.web.loginPerMinute, ONE_MINUTE)
        return email
    }

    private fun signedIn(login: WebLogin): ResponseEntity<Void> =
        ResponseEntity.status(HttpStatus.SEE_OTHER)
            .header(HttpHeaders.SET_COOKIE, sessionCookie(login.token).toString())
            .header(HttpHeaders.SET_COOKIE, csrfCookie(login.csrfToken).toString())
            .header(HttpHeaders.SET_COOKIE, clearedCookie(REF_COOKIE_NAME).toString())
            .location(URI.create("/web/#/home"))
            .build()

    private fun profile(context: WebSessionContext): ProfileDto =
        query.profile(context.user, context.record.firstName, context.record.username)

    private fun requireCardId(raw: String): String {
        val cardId = raw.trim()
        if (cardId.isEmpty() || cardId.length > 64) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "cardId is required")
        }
        return cardId
    }

    private fun requireUuid(raw: String): UUID = try {
        UUID.fromString(raw.trim())
    } catch (_: IllegalArgumentException) {
        throw ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid identifier")
    }

    private fun webOperationId(raw: String): String {
        val id = raw.trim()
        if (id.length !in 8..120) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "operation id must be 8..120 characters")
        }
        return "web:$id"
    }

    private fun requireSameOrigin(request: HttpServletRequest) {
        val origin = request.getHeader(HttpHeaders.ORIGIN)?.trimEnd('/') ?: ""
        if (!origin.equals(publicOrigin(), ignoreCase = true)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "untrusted origin")
        }
    }

    /**
     * Session cookies are `Secure` whenever the configured public origin is HTTPS.
     * A plain-HTTP local run (feature flag on, no Telegram widget domain) still has
     * to accept its own cookies, and it cannot leak them over a secure transport it
     * does not use.
     */
    private fun secureCookies(): Boolean = publicOrigin().startsWith("https://", ignoreCase = true)

    private fun publicOrigin(): String = runCatching {
        val uri = URI.create(properties.publicBaseUrl)
        "${uri.scheme}://${uri.rawAuthority}"
    }.getOrDefault("")

    private fun clientAddress(request: HttpServletRequest): String =
        request.remoteAddr?.takeIf { it.isNotBlank() } ?: "unknown"

    private fun sessionCookie(token: String): ResponseCookie = ResponseCookie
        .from(WebAuthService.COOKIE_NAME, token)
        .httpOnly(true)
        .secure(secureCookies())
        .sameSite("Lax")
        .path("/")
        .maxAge(Duration.ofDays(WebAuthService.IDLE_DAYS))
        .build()

    private fun csrfCookie(token: String): ResponseCookie = ResponseCookie
        .from(WebAuthService.CSRF_COOKIE_NAME, token)
        .httpOnly(false)
        .secure(secureCookies())
        .sameSite("Lax")
        .path("/")
        .maxAge(Duration.ofDays(WebAuthService.IDLE_DAYS))
        .build()

    private fun clearedCookie(name: String): ResponseCookie = ResponseCookie
        .from(name, "")
        .httpOnly(name == WebAuthService.COOKIE_NAME)
        .secure(secureCookies())
        .sameSite("Lax")
        .path("/")
        .maxAge(Duration.ZERO)
        .build()

    private companion object {
        val EMAIL = Regex("[a-z0-9.!#$%&'*+/=?^_{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+")
        val ONE_MINUTE: Duration = Duration.ofMinutes(1)
        const val REF_COOKIE_NAME = "purrrfolio_ref"
    }
}
