package com.anry88.purrrfolio.telegram

import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.kotlinModule
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test

class TelegramInlineQueryResultPhotoTest {

    private val mapper = ObjectMapper().registerModule(kotlinModule())

    @Test
    fun `a url photo result serializes with Telegram field names`() {
        val result: TelegramInlineQueryResult = TelegramInlineQueryResultPhoto(
            id = "share-sleepy",
            photoUrl = "https://purrrfolio.example/assets/cards/sleepy.png",
            thumbUrl = "https://purrrfolio.example/assets/cards/sleepy.png",
            caption = "Sleepy — Purrrfolio",
            replyMarkup = TelegramReplyMarkup(
                inlineKeyboard = listOf(
                    listOf(TelegramInlineButton(text = "Start", url = "https://t.me/PurrrfolioBot?start=ref_42")),
                ),
            ),
        )

        val json = mapper.readTree(mapper.writeValueAsString(result))

        assertThat(json["type"].asText()).isEqualTo("photo")
        assertThat(json["photo_url"].asText()).contains("/assets/cards/sleepy.png")
        assertThat(json["thumb_url"].asText()).contains("/assets/cards/sleepy.png")
        assertThat(json["photo_width"].asInt()).isEqualTo(1024)
        assertThat(json["photo_height"].asInt()).isEqualTo(1536)
        assertThat(json["reply_markup"]["inline_keyboard"][0][0]["url"].asText())
            .isEqualTo("https://t.me/PurrrfolioBot?start=ref_42")
    }
}
