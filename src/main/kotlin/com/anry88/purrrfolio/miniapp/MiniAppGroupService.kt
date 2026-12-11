package com.anry88.purrrfolio.miniapp

import com.anry88.purrrfolio.game.ChatLeaderboardResult
import com.anry88.purrrfolio.game.ChatLeaderboardService
import com.anry88.purrrfolio.game.GameService
import com.anry88.purrrfolio.repository.GroupRaffleRepository
import com.anry88.purrrfolio.telegram.TelegramClient
import com.anry88.purrrfolio.models.User
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException

/**
 * Group-only screens. The chat id arrives from the launch link, so it is never
 * trusted on its own: every request re-checks membership through the Telegram Bot
 * API before any leaderboard or raffle data is returned. A private launch therefore
 * cannot open the Friends drop or read another chat's ranking.
 */
@Service
class MiniAppGroupService(
    private val leaderboard: ChatLeaderboardService,
    private val raffles: GroupRaffleRepository,
    private val telegramClient: TelegramClient,
    private val gameService: GameService,
) {
    fun rank(user: User, chatId: Long, page: Int): RankDto {
        val telegramId = requireMember(user, chatId)
        return when (val result = leaderboard.page(chatId, telegramId, user.id, page, localeOf(user))) {
            ChatLeaderboardResult.Unavailable ->
                throw ResponseStatusException(HttpStatus.FORBIDDEN, "Ranking is available to group members only")
            is ChatLeaderboardResult.Page -> RankDto(
                chatId = chatId,
                page = result.page,
                totalPages = result.pages,
                entries = result.entries.map {
                    RankEntryDto(it.rank, it.name, it.xp, mine = it.userId == user.id)
                },
                ownXp = result.ownXp,
            )
        }
    }

    fun raffle(user: User, chatId: Long, firstName: String? = null, username: String? = null): RaffleDto {
        requireMember(user, chatId)
        gameService.rememberGroupMember(chatId, user, firstName, username)
        // The bot runs the same guarded routine after group messages. Winning packs
        // are credited under the shared chat lock, so a bot race cannot run twice.
        gameService.runGroupRaffleIfDue(chatId, user)
        val last = raffles.findLastRaffle(chatId)
            ?: return RaffleDto(chatId, null, 0, 0, emptyList())
        return RaffleDto(
            chatId = chatId,
            raffledAt = last.raffledAt,
            memberCount = last.memberCount,
            packsGranted = last.packsGranted,
            winners = raffles.findWinners(last.id).map { (userId, packs, name) ->
                RaffleWinnerDto(name = name, packs = packs, mine = userId == user.id)
            },
        )
    }

    /** True only when the caller is a current human member of that chat. */
    fun isMember(user: User, chatId: Long): Boolean {
        val telegramId = user.telegramUserId ?: return false
        return ChatLeaderboardService.isCurrentMember(telegramClient.getChatMember(chatId, telegramId), telegramId)
    }

    private fun requireMember(user: User, chatId: Long): Long {
        if (chatId >= 0) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Group chat id is required")
        }
        if (!isMember(user, chatId)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Group membership could not be verified")
        }
        return requireNotNull(user.telegramUserId)
    }

    private fun localeOf(user: User) = com.anry88.purrrfolio.i18n.GameLocale.fromCode(user.language)
}
