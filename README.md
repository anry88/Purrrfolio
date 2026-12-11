# Purrrfolio

Purrrfolio (КотоКоллекция) is a Telegram-first collectible card game about cozy kawaii cats. Players open fluffy packs, complete themed sets, and trade duplicates. There is no in-game currency; extra packs are bought with Telegram Stars.

The repository contains one Kotlin/Spring Boot/PostgreSQL backend with two clients:
the Telegram bot and a Telegram Mini App served at `/app`. Both use the same player
identity, inventory, XP, pack ledger, trade pool, marketplace and payment records —
there is no second database and no duplicated game rules. Implemented today: JDBC
persistence, pack and free-card claims, collection galleries, crafting, random trades,
a card-for-card marketplace, Telegram Stars purchases and refunds, group raffles,
Prometheus metrics, and a private TikTok API demo surface for marketing review.
The JSON catalog contains 453 cards across 24 collections.

![Starter cards](assets/cards/sleepy.png)

## Gameplay

Open [`@PurrrfolioBot`](https://t.me/PurrrfolioBot) and use:

- `/start` — register and open the main menu
- `/collection` — inspect owned cards and duplicates (10 collections per page)
- `/pack` — open a fluffy pack (3 cards)
- `/freecard` — immediately claim a free single card when due (first immediately, then every 3 hours)
- `/craft` — melt duplicates into points (15 pts = 1 pack)
- `/buy` — buy packs with Telegram Stars (1/3/5/10 packs for 5/12/16/25 Stars)
- `/trade` — random trade of a duplicate from the shared pool
- `/market` — list duplicates, browse others, offer card-for-card trades (listings paginate 5 per page; unsold listings return to the owner after 7 days)
- `/language` — switch between English and Russian
- `/menu` — show action buttons under a message
- `/notifications` — enable reminders or pause them for 10 hours, 1 day, 3 days, or forever
- `/xp` — cumulative experience from pack and free-card draws, including duplicates (Common → Legendary: 1 / 2 / 3 / 5 / 8 / 12 XP)
- `/rank` — XP ranking inside the current group, among known players with verified membership (10 per page)
- `/help` — command help
- `/paysupport` — select a Stars purchase and request an admin-approved refund

## Mini App

The Mini App is the same game in a touch interface. Open the bot in a private chat
and use the `Purrrfolio` menu button, or open `/app` inside Telegram. Every screen
maps to a bot command and calls the same server-side operation:

| Mini App screen | Bot equivalent |
| --- | --- |
| Home | `/start`, `/menu` |
| Album → collection → card | `/collection` |
| Pack reveal | `/pack` |
| Free card | `/freecard` |
| Craft | `/craft` |
| Trade | `/trade` |
| Market | `/market` |
| Shop | `/buy` |
| Support | `/paysupport`, `/answer` |
| Admin | `/refund`, `/reject`, `/ask` |
| XP & history | `/xp` |
| Settings | `/language`, `/notifications` |
| Ranking / raffle | `/rank` and group raffles |
| Help | `/help` |

Mini App mutations carry a client-generated operation id stored in
`miniapp_operations`. Repeating the same request after a lost connection returns the
stored result instead of drawing, debiting, crafting or settling twice. A group
launch link only hints at the chat: ranking, the daily raffle and Friends-only
draws all re-check `getChatMember` on the server, so a private launch or a stale
link cannot open another group's ranking or the Friends drop.

Enable or disable the client with `MINIAPP_ENABLED` (default `true`). The menu button
is registered only when `publicBaseUrl` is HTTPS. `MINIAPP_DEV_TELEGRAM_ID` is a
local-only escape hatch that authenticates a fixed Telegram user without `initData`;
keep it `0` in production. `MINIAPP_MAX_AUTH_AGE_SECONDS` bounds `initData` freshness
and `MINIAPP_PAGE_SIZE` sets list page size. See
[docs/mini-app/design.md](docs/mini-app/design.md) for screens and the parity matrix,
[docs/mini-app/acceptance.md](docs/mini-app/acceptance.md) for automated evidence and
manual-only checks, and [docs/mini-app/pilot.md](docs/mini-app/pilot.md) for the pilot
and rollback runbook.

The bot ignores arbitrary text and unsupported commands. In private and group
chats it responds only to supported slash commands, controls, and documented
text aliases.

Common actions also work as plain chat words in both languages: `pack` / `набор`,
`craft` / `крафт`, `market` / `биржа`, and `card`, `cat`, `kitty`, `kitten` /
`карточка`, `котик`, `кот`, `котейка`, `кошка`, `котёнок` for the free card.
`/menu` provides inline action buttons. The persistent reply keyboard is kept in
private chats; group and supergroup replies remove it. Existing group keyboards
can be cleared with `/help`, without a separate service message.

Reminders are enabled by default and sent privately: unopened packs once daily
at 12:00 in the configured game timezone, and a free card once when it becomes
available. Pauses and delivery state survive restarts. A ready card waits until
a pause ends; old unclaimed free cards are included. Blocked or unreachable
recipients are excluded until they contact the bot privately or unblock it.
Reminder messages are paced; Telegram rate limits pause the broadcast until
sending is allowed again.

Four permanent collections add 88 cards: Fairy Tales (24), Underwater World (24),
Music & Dance (20), and Little Garden (20). All six rarities are represented in
each collection. They use the usual rarity odds and collection reward.

Special collections have their own drop conditions: Calendar Cats follow the
current month or season; Friends cards can drop only from pack or free-card
requests made in a Telegram group or supergroup. Special status does not alter
the configured rarity odds.

Halloween 2026 contains 20 special cards about festive activities, decorations,
and costumes. They can drop from packs and free-card claims from October 15
through November 15, 2026, inclusive, in the configured game timezone, in both
private and group chats. Collected cards remain available for galleries and
trading after the event. The 2026 window does not automatically repeat next year.

Three more Special collections add 20 cards each. Drops are available from packs
and free-card claims in private and group chats. Dates are inclusive in the
configured game timezone.

| Collection | Drop window |
| --- | --- |
| Christmas & New Year | Dec 16, 2026 – Jan 15, 2027 |
| Valentine’s Day | Feb 1–28, 2027 |
| St. Patrick’s Day | Mar 1–31, 2027 |

Collected cards remain in galleries and trading after the event. These windows
are for the listed seasons.

Completing a themed collection grants five free packs. The reward is tracked per
catalog version: if new cards are later added to that collection, completing
the expanded set grants another five packs.

In eligible groups with at least 10 members, the bot can also run one automatic
pack raffle per 24 hours after a supported command. Registered players seen in
that group form the winner pool.

The bot is English by default; players whose Telegram language is Russian see Russian copy automatically. Use `/language` at any time to switch.

## Current Engineering Status

The gameplay above is implemented and backed by PostgreSQL. Player creation and
starter packs commit atomically. Pack balance validation, debit, card upserts,
and completion rewards also commit in one transaction while a per-player row
lock prevents double spending from concurrent taps. Pack results are recorded by
Telegram `update_id`, so a delivery retry restores the same cards without another
debit. PostgreSQL Testcontainers coverage exercises registration, concurrency,
persistence, and the photo-send flow.

New players receive a short welcome plus a prominent starter-pack button. Every
card reveal and collection gallery includes a share button that opens Telegram's
recipient chooser. The shared post contains the card photo and a named referral
link without exposing the image URL or a raw referral URL. A genuinely new player
joining through it receives 5 referral packs in addition to the normal 3 starter
packs, for 8 total. The referrer receives 5 packs for each of the first 10 such
registrations in a calendar month; later newcomers still receive all 8 packs.

## Product Principles

- A normal session should fit into 1–3 minutes of Telegram chat.
- Depth comes from rarity, themed sets, duplicates, and social trading — not from a separate client UI.
- Every completed collection grants 5 packs; an expanded collection can grant again after its new version is completed.
- There is no in-game currency: 3 starter packs of 3 cards, then 1 free single card every 3 hours, extra packs via Telegram Stars.
- Card definitions, themes, pack prices, and rarity weights are data-driven JSON.
- The backend is the authority for inventory, packs, trades, and marketplace settlement.

## Stack

`Kotlin` `Spring Boot` `PostgreSQL` `Flyway` `Telegram Bot API` `Gradle`

## Documentation

- Implementation spec (bot + Mini App parity): [docs/implementation-spec.md](docs/implementation-spec.md)
- Mini App screens and parity matrix: [docs/mini-app/design.md](docs/mini-app/design.md)
- Browser version scope (in progress behind `WEB_CLIENT_ENABLED`): [docs/web/scope.md](docs/web/scope.md)
- Browser version auth and session model: [docs/web/auth.md](docs/web/auth.md)
- Browser version screens and accessibility: [docs/web/design.md](docs/web/design.md)
- Product overview: [docs/product-overview.md](docs/product-overview.md)
- Architecture: [DOCUMENTATION.md](DOCUMENTATION.md)
- Agent guide: [AGENTS.md](AGENTS.md)

## Private Marketing Integrations

`/go/tiktok` is a private admin-only page for TikTok Developer review and future
API-based video posting automation. It is not part of the player game surface.
Configure `MARKETING_ADMIN_TOKEN`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`,
and `TIKTOK_REDIRECT_URI` before using it.

## Local Development

### Requirements

- JDK 17+
- Docker (for PostgreSQL) or a local PostgreSQL instance
- Telegram bot token (from [@BotFather](https://t.me/BotFather))

### Quick start

```bash
docker compose up -d
cp src/main/resources/application-local.example.yml src/main/resources/application-local.yml
# edit application-local.yml with TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET,
# PAYMENT_PAYLOAD_SECRET, and the private ADMIN_TG_ID used for payment-support decisions.
# For the Mini App set a public HTTPS PURRRFOLIO_PUBLICBASEURL (or MINIAPP_ENABLED=false).
# The browser client is off by default: set WEB_CLIENT_ENABLED=true to serve /web.
# It has Telegram sign-in, the album, collection and card screens, pack, free card,
# craft, random trade, market, shop, payment support and settings; XP and reminders
# are still being built (docs/web/).
# Telegram sign-in requires the public origin to be bound to the bot in BotFather
# with /setdomain.
# Telegram only opens Mini Apps over HTTPS: for a real client run a tunnel to :8080
# and use that origin. MINIAPP_DEV_TELEGRAM_ID is an API-only local escape hatch;
# the page still requires Telegram.WebApp.initData, and the menu button is skipped
# on plain HTTP.

./gradlew test
./gradlew bootRun --args='--spring.profiles.active=local'
```

Card art (`assets/cards/`, mirrored to `src/main/resources/static/assets/cards/`) is generated with an image model from the prompts in `docs/source/card-art-prompts.md` — one standalone 1024×1536 PNG per card, no sprite sheets or script rendering.

## Repository Layout

```text
src/main/kotlin/com/anry88/purrrfolio/
  catalog/     JSON-driven card and theme definitions
  collection/  themed set progress helpers
  craft/       duplicate-to-pack crafting policy
  i18n/        English/Russian player-facing copy
  pack/        weighted pack opening logic
  trade/       trade and marketplace policies
  repository/  JDBC repositories for players, inventory, economy, and trades
  telegram/    Telegram API client and update models
  game/        command routing and player-facing copy
  observability/ Micrometer metrics and database gauges
  web/         health checks and bot webhook
  miniapp/     initData auth, REST API, operation receipts, shared game services
  static/app/  vanilla-JS Mini App (no build step)
assets/cards/  generated card PNGs (source of truth for art pipeline)
docs/mini-app/ Mini App design and parity matrix
docs/source/   original concept and sprite sheet images
```

## License

Apache License 2.0 — see [LICENSE](LICENSE).

## Mini App deployment and rollback

The Mini App is static files plus REST endpoints on the existing service; it has no
separate deployable and no build step. To roll it out:

1. Serve the app over HTTPS and set `publicBaseUrl` to that origin.
2. Keep `MINIAPP_ENABLED=true`; the bot registers the menu button on startup when the
   URL is HTTPS.
3. Apply Flyway `V24` (adds `miniapp_operations`) with the normal migration run.

To roll back the client without touching game data, set `MINIAPP_ENABLED=false` and
restart. The bot keeps working; `/api/miniapp/*` returns 401 and the menu button can
be reset in BotFather. No table is dropped and no player state changes.

Free-card reminders arrive when a card becomes available and repeat every seven days
until it is claimed, respecting notification pauses, permanent opt-out, and bot blocks.
Unopened-pack reminders continue daily at 12:00 game time. XP survives crafting, trades,
and Stars refunds. Every new card acquisition is recorded; transferred/returned cards earn
zero XP. Historical XP uses the agreed estimate from surviving holdings (including escrow)
and retained pack receipts, without double-counting the same card copies.
