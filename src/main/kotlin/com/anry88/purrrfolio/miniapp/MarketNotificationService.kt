package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.catalog.CardCatalog
import com.anry88.purrrfolio.catalog.CardDefinition
import com.anry88.purrrfolio.game.MarketplaceRejection
import com.anry88.purrrfolio.game.MarketplaceSettlement
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.i18n.Messages
import com.anry88.purrrfolio.i18n.nameFor
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.telegram.TelegramClient
import com.anry88.purrrfolio.telegram.TelegramInlineButton
import com.anry88.purrrfolio.telegram.TelegramReplyMarkup
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.util.UUID

/**
 * Private Telegram notifications for market actions started in the Mini App.
 *
 * The bot notifies the counterpart directly from its own handlers. When the acting
 * player uses the Mini App instead, the other player must still receive the same
 * private message (and the same accept/reject buttons, which are handled by the bot
 * and mutate the shared marketplace). Best effort: a failed send never rolls back
 * the settled transaction.
 */
@Service
class MarketNotificationService(
    private val telegramClient: TelegramClient,
    private val cardCatalog: CardCatalog,
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    fun offerReceived(owner: User, offerId: UUID, targetCardId: String, offeredCardId: String) {
        val locale = GameLocale.fromCode(owner.language)
        val text = Messages.t(
            "market.offerReceived",
            locale,
            cardLine(targetCardId, locale),
            cardLine(offeredCardId, locale),
        )
        send(owner, text, TelegramReplyMarkup(
            inlineKeyboard = listOf(
                listOf(
                    TelegramInlineButton(Messages.t("market.accept", locale), "m:acc:$offerId"),
                    TelegramInlineButton(Messages.t("market.reject", locale), "m:rej:$offerId"),
                ),
            ),
        ))
    }

    fun offerAccepted(settlement: MarketplaceSettlement) {
        notifyReceived(settlement.targetOwner, settlement.offeredCardId)
        notifyReceived(settlement.offerOwner, settlement.targetCardId)
    }

    fun offerRejected(rejection: MarketplaceRejection) {
        val targetLocale = GameLocale.fromCode(rejection.targetOwner.language)
        send(rejection.targetOwner, Messages.t("market.offerRejectedByYou", targetLocale))
        val peerLocale = GameLocale.fromCode(rejection.offerOwner.language)
        send(rejection.offerOwner, Messages.t("market.offerRejectedNotice", peerLocale))
    }

    private fun notifyReceived(owner: User, receivedCardId: String) {
        val locale = GameLocale.fromCode(owner.language)
        send(owner, Messages.t("market.offerAccepted", locale, cardLine(receivedCardId, locale)))
    }

    private fun cardLine(cardId: String, locale: GameLocale): String {
        val card: CardDefinition = runCatching { cardCatalog.card(cardId) }.getOrNull() ?: return cardId
        val theme = runCatching { cardCatalog.collection(card.themeId) }.getOrNull()
        val rarity = if (locale == GameLocale.RU) card.rarity.labelRu else card.rarity.labelEn
        return "${card.rarity.emoji} ${card.nameFor(locale)} · $rarity" +
            (theme?.let { " · ${it.nameFor(locale)}" } ?: "")
    }

    private fun send(user: User, text: String, markup: TelegramReplyMarkup? = null) {
        val telegramId = user.telegramUserId ?: return
        runCatching {
            telegramClient.sendMessage(telegramId, text, markup)
        }.onFailure { logger.warn("Failed to send Mini App market notification to player {}", user.id, it) }
    }
}
