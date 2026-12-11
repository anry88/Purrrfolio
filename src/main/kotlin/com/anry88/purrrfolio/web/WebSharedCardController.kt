package com.anry88.purrrfolio.web

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.i18n.nameFor
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import org.springframework.web.util.HtmlUtils.htmlEscape

internal fun webRegistrationSource(value: String?): String? =
    value?.trim()?.lowercase()?.takeIf { WEB_SOURCE.matches(it) }

private val WEB_SOURCE = Regex("[a-z0-9_-]{1,64}")

/** Public previews contain catalogue data only. Referral attribution happens on sign-in. */
@RestController
class WebSharedCardController(
    private val properties: PurrrfolioProperties,
    private val catalog: CardCatalog,
) {
    @GetMapping("/web/share/{cardId}", produces = ["text/html;charset=UTF-8"])
    fun preview(
        @PathVariable cardId: String,
        @RequestParam(required = false) ref: String?,
        @RequestHeader(HttpHeaders.ACCEPT_LANGUAGE, required = false) languages: String?,
    ): ResponseEntity<String> {
        val card = try {
            catalog.card(cardId)
        } catch (_: IllegalArgumentException) {
            throw ResponseStatusException(HttpStatus.NOT_FOUND)
        }
        val locale = GameLocale.fromTelegramLanguageCode(languages?.substringBefore(',')?.substringBefore(';'))
        val name = htmlEscape(card.nameFor(locale))
        val image = htmlEscape(card.imagePath)
        val publicImage = htmlEscape(properties.publicBaseUrl.trimEnd('/') + card.imagePath)
        val source = webRegistrationSource(ref)
        val playUrl = "/web/" + (source?.let { "?ref=$it" } ?: "") + "#/card/${card.id}"
        val play = if (locale == GameLocale.RU) "Открыть в Purrrfolio" else "Open in Purrrfolio"
        val html = """
            <!doctype html>
            <html lang="${locale.code}">
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <title>$name · Purrrfolio</title>
              <meta property="og:title" content="$name · Purrrfolio">
              <meta property="og:type" content="website">
              <meta property="og:image" content="$publicImage">
              <link rel="stylesheet" href="/web/web.css">
            </head>
            <body>
              <main class="shared-card">
                <h1>$name</h1>
                <figure class="detail-art"><img src="$image" alt="$name"></figure>
                <a class="action" href="${htmlEscape(playUrl)}">$play</a>
              </main>
            </body>
            </html>
        """.trimIndent()
        return ResponseEntity.ok().varyBy(HttpHeaders.ACCEPT_LANGUAGE).body(html)
    }
}
