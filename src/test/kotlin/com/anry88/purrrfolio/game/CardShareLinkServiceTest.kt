package com.anry88.purrrfolio.game

import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.catalog.CardRarity
import com.anry88.purrrfolio.config.PurrrfolioProperties
import com.anry88.purrrfolio.config.TelegramProperties
import com.anry88.purrrfolio.i18n.GameLocale
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test

class CardShareLinkServiceTest {
    private val service = CardShareLinkService(
        PurrrfolioProperties(
            publicBaseUrl = "https://purrrfolio.example/",
            telegram = TelegramProperties(botUsername = "PurrrfolioBot"),
        ),
    )

    @Test
    fun `html caption escapes text and keeps the named referral link`() {
        val card = CardDefinition(
            id = "sleepy",
            nameEn = "Sleepy & Co <3",
            nameRu = "Соня",
            themeId = "cozy-home",
            rarity = CardRarity.COMMON,
            imagePath = "/assets/cards/sleepy.png",
        )

        val html = service.sharedCaptionHtml(card, ownerUserId = 42, locale = GameLocale.EN)

        assertThat(html).contains("Sleepy &amp; Co &lt;3")
        assertThat(html).contains("<a href=\"https://t.me/PurrrfolioBot?start=ref_42\">")
        assertThat(html).doesNotContain("<3")
    }

    @Test
    fun `inline share hides referral URL under localized caption text`() {
        val card = CardDefinition(
            id = "sleepy",
            nameEn = "Sleepy",
            nameRu = "Соня",
            themeId = "cozy-home",
            rarity = CardRarity.COMMON,
            imagePath = "/assets/cards/sleepy.png",
        )

        val query = service.inlineQuery(card, ownerUserId = 42)
        val caption = service.sharedCaption(card, ownerUserId = 42, locale = GameLocale.RU)
        val captionEn = service.sharedCaption(card, ownerUserId = 42, locale = GameLocale.EN)
        val richMessage = service.sharedRichMessageHtml(card, ownerUserId = 42, locale = GameLocale.RU)

        assertThat(query).isEqualTo("share:42:sleepy")
        assertThat(service.parseInlineQuery(query)).isEqualTo(CardShareRequest(42, "sleepy"))
        assertThat(service.thumbnailUrl(card)).isEqualTo("https://purrrfolio.example/assets/cards/sleepy.png")
        assertThat(caption).contains("Мне выпал котик <b>Соня</b>")
        assertThat(caption).contains("<a href=\"https://t.me/PurrrfolioBot?start=ref_42\">🐾 Начни свою коллекцию</a>")
        assertThat(caption).doesNotContain("8 наборов")
        assertThat(captionEn).contains("<a href=\"https://t.me/PurrrfolioBot?start=ref_42\">🐾 Start your collection</a>")
        assertThat(captionEn).doesNotContain("8 packs")
        assertThat(caption).doesNotContain("/assets/cards/")
        assertThat(caption).doesNotContain("https://purrrfolio.example")
        assertThat(richMessage).startsWith("<img src=\"tg://photo?id=card\"/>")
            .contains("<p>Мне выпал котик <b>Соня</b>")
            .contains("<p><a href=\"https://t.me/PurrrfolioBot?start=ref_42\">")
    }

    @Test
    fun `invalid or edited inline share query is rejected`() {
        assertThat(service.parseInlineQuery("share:42:sleepy extra")).isNull()
        assertThat(service.parseInlineQuery("share:-1:sleepy")).isNull()
        assertThat(service.parseInlineQuery("other:42:sleepy")).isNull()
    }
}
