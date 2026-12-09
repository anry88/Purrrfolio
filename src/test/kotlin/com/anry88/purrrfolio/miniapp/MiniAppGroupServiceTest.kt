package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.game.ChatLeaderboardResult
import com.anry88.purrrfolio.game.ChatLeaderboardService
import com.anry88.purrrfolio.game.ChatXpEntry
import com.anry88.purrrfolio.game.GameService
import com.anry88.purrrfolio.i18n.GameLocale
import com.anry88.purrrfolio.models.User
import com.anry88.purrrfolio.repository.GroupRaffleRepository
import com.anry88.purrrfolio.telegram.TelegramChatMember
import com.anry88.purrrfolio.telegram.TelegramChatMemberUser
import com.anry88.purrrfolio.telegram.TelegramClient
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException
import java.time.OffsetDateTime

/**
 * Group screens must verify membership on the server. A chat id in the launch link
 * is only a hint; it never authorizes a leaderboard or raffle read.
 */
class MiniAppGroupServiceTest {

    private val leaderboard = mock(ChatLeaderboardService::class.java)
    private val raffles = mock(GroupRaffleRepository::class.java)
    private val telegram = mock(TelegramClient::class.java)
    private val game = mock(GameService::class.java)
    private val service = MiniAppGroupService(leaderboard, raffles, telegram, game)

    private val now = OffsetDateTime.now()
    private val player = User(
        id = 11,
        telegramUserId = 501,
        language = "en",
        lastFreePackOpenedAt = null,
        lastFreeCardAt = null,
        craftPoints = 0,
        registrationSource = "direct",
        availablePacks = 0,
        createdAt = now,
        updatedAt = now,
        xp = 0,
    )

    @Test
    fun `a non-member cannot read the group ranking`() {
        `when`(telegram.getChatMember(-100L, 501)).thenReturn(
            TelegramChatMember(
                user = TelegramChatMemberUser(id = 501, isBot = false),
                status = "left",
            ),
        )

        assertThatThrownBy { service.rank(player, -100L, 0) }
            .isInstanceOf(ResponseStatusException::class.java)
            .extracting { (it as ResponseStatusException).statusCode }
            .isEqualTo(HttpStatus.FORBIDDEN)
    }

    @Test
    fun `an absent membership lookup is treated as not a member`() {
        `when`(telegram.getChatMember(-100L, 501)).thenReturn(null)

        assertThatThrownBy { service.raffle(player, -100L) }
            .isInstanceOf(ResponseStatusException::class.java)
    }

    @Test
    fun `a verified member receives the page with their own row marked`() {
        `when`(telegram.getChatMember(-100L, 501)).thenReturn(
            TelegramChatMember(
                user = TelegramChatMemberUser(id = 501, isBot = false),
                status = "member",
            ),
        )
        `when`(leaderboard.page(-100L, 501, 11, 0, GameLocale.EN)).thenReturn(
            ChatLeaderboardResult.Page(
                entries = listOf(
                    ChatXpEntry(userId = 11, xp = 40, name = "Mira", rank = 1),
                    ChatXpEntry(userId = 12, xp = 20, name = "Kit", rank = 2),
                ),
                page = 0,
                pages = 1,
                ownXp = 40,
            ),
        )

        val rank = service.rank(player, -100L, 0)

        assertThat(rank.entries).hasSize(2)
        assertThat(rank.entries.first().mine).isTrue()
        assertThat(rank.entries.last().mine).isFalse()
        assertThat(rank.ownXp).isEqualTo(40)
    }

    @Test
    fun `a private chat id is rejected before any external call`() {
        assertThatThrownBy { service.rank(player, 501L, 0) }
            .isInstanceOf(ResponseStatusException::class.java)
            .extracting { (it as ResponseStatusException).statusCode }
            .isEqualTo(HttpStatus.BAD_REQUEST)
    }

    @Test
    fun `a group without raffles returns an empty result`() {
        `when`(telegram.getChatMember(-100L, 501)).thenReturn(
            TelegramChatMember(
                user = TelegramChatMemberUser(id = 501, isBot = false),
                status = "creator",
            ),
        )
        `when`(raffles.findLastRaffle(-100L)).thenReturn(null)

        val raffle = service.raffle(player, -100L, "Mira", "mira")

        verify(game).rememberGroupMember(-100L, player, "Mira", "mira")
        verify(game).runGroupRaffleIfDue(-100L, player)
        assertThat(raffle.raffledAt).isNull()
        assertThat(raffle.winners).isEmpty()
    }
}
