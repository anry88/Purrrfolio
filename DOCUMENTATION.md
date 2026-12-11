# Purrrfolio Architecture

This document describes the architecture of Purrrfolio: one Kotlin/Spring Boot/PostgreSQL
backend for the Telegram bot, the Telegram Mini App and the browser client. All three use
the same gameplay services, PostgreSQL tables and catalogue.

## Overview

The server starts from `PurrrfolioApplication.kt`: Spring Boot loads configuration, runs Flyway migrations, exposes health/metrics endpoints, and handles Telegram webhook updates at `POST /bot`.

Core business logic is split into small packages:

- `catalog/` — JSON-driven cards, themes, rarities
- `collection/` — themed set progress
- `i18n/` — localized player copy (EN/RU) and locale helpers
- `pack/` — weighted random pack openings
- `trade/` — trade and marketplace rules
- `craft/` — duplicate-to-pack crafting policy
- `repository/` — JDBC persistence for players, inventory, economy, trades, payments, rewards, and raffles
- `game/` — command routing, shared transactional gameplay services, delivery workers
- `miniapp/` — Mini App initData authentication, REST API, operation receipts
- `telegram/` — Telegram API integration
- `observability/` — Micrometer counters and database gauges
- `web/` — Telegram webhook, browser authentication and REST entry points
- `src/main/resources/static/app/` — vanilla-JS Mini App client (no build step)
- `src/main/resources/static/web/` — vanilla-JS browser client (no build step)

## Runtime Surfaces

| Surface | Status |
| --- | --- |
| Telegram bot commands | Implemented (`GameService`) |
| Telegram webhook | Implemented (`WebhookController`) |
| Telegram long polling | Implemented for local/optional runtime use (`TelegramPollingRunner`) |
| TikTok marketing API demo | Implemented as a private admin surface (`/go/tiktok`) |
| Mini App (Telegram WebApp at `/app`) | Implemented (`MiniAppController`, `static/app/`) |
| Browser client (`/web`) | Pilot (`WebApiController`, `static/web/`) |
| Admin UI | Mini App admin section for payment support; no separate admin web app |

## Data Flow

### Registration

1. Telegram update arrives at `/bot`.
2. Webhook validates the secret token and claims `update_id` as `PROCESSING`; failures release the claim and successful handlers mark it `PROCESSED`.
3. The first supported command or text alias creates `users` by `telegram_user_id`.
4. Russian Telegram language codes select RU; all others select EN. `/language` can change the stored language later.
5. User creation and the 3-pack starter `pack_ledger` grant commit in one transaction; a normalized `/start <source>` code is stored in `users.registration_source`.
6. For a valid `ref_<users.id>` source, the transaction claims one `referral_rewards` row and always grants 5 packs to the new player, who therefore starts with 8 packs. The referrer receives 5 packs for their first 10 referred registrations in each calendar month; later newcomers still receive their bonus, while `referrer_rewarded=false` records that the monthly referrer grant was skipped. The referrer row lock makes the cap safe under concurrent registrations. Existing accounts, missing referrers, self-referrals, and retries do not receive another grant.
7. A new `/start` receives a short welcome followed by a dedicated inline button for opening the starter packs. The newcomer always receives the applicable localized referral message; the referrer is notified only when their grant was made.

### Card sharing

1. Reveal and gallery messages use an inline button with `switch_inline_query`, which opens Telegram's recipient chooser with an opaque `share:<owner>:<card>` query.
2. The resulting `inline_query` is accepted only when the Telegram sender owns both the internal player id and the card, preventing query tampering.
3. Telegram's reusable photo `file_id` is captured after normal photo delivery and persisted in `telegram_card_files`.
4. The bot answers with an `InlineQueryResultArticle`, so the chooser shows one clear tappable title and the card thumbnail without extra metadata. Its `InputRichMessageContent` reuses the saved Telegram `file_id`, so the shared post contains the full card photo, a named referral link, and a start button. The public asset URL is used only for the chooser thumbnail; neither it nor the raw referral URL is printed in the shared message.
5. When no `file_id` has been cached yet (for example the first share from the Mini App), the bot answers with a URL photo result instead. Telegram fetches the public HTTPS card art itself, so sharing still delivers the photo, the named link and the start button; later shares reuse the cached file id.

### Pack opening

1. `/pack` locks the player's `users` row and rechecks the ledger balance, preventing two concurrent taps from spending the same pack.
2. Empty stash → `/buy` prompt. Free single cards are fully separate: `/freecard`
   immediately grants the card when due (first card immediately, then every 3h via
   `users.last_free_card_at`) and shows an hours/minutes countdown otherwise.
3. The negative `pack_ledger` row, weighted roll, `user_cards` upserts, acquisition history and XP, completion rewards, and `pack_opening_receipts` row commit in one transaction.
4. `pack_opening_receipts.update_id` stores the exact rolled/new card ids. A webhook retry restores that result rather than consuming another pack.
5. The transaction also enqueues `pack_delivery_jobs` for the original chat; the webhook acknowledges after this durable enqueue, without waiting on Telegram. Two dedicated delivery threads send one step at a time: “Opening a pack…”, each card with its share button, the summary, and any completion reward notice. The committed step cursor prevents ordinary retries from resending earlier messages. Text fallback remains available for photo failures except Telegram 429.
6. A 429 stores `next_attempt_at` using Telegram's `retry_after` from the end of the failed call (60 seconds if absent), and updates `telegram_chat_delivery_state`. No worker, webhook or scheduler thread sleeps through the restriction. Jobs in that chat wait; other chats can proceed. Successful steps leave at least 1.1 seconds of quiet in private chats or 3.1 seconds in groups, following [Telegram's chat limits](https://core.telegram.org/bots/faq#my-bot-is-hitting-limits-how-do-i-avoid-this). Row locks with `SKIP LOCKED` serialize each job and chat across workers; Telegram calls never hold a player row lock. State survives restarts. Temporary failures retry after five seconds; permanent Telegram 4xx failures are retained as `FAILED`. The Telegram-accept-before-commit crash window remains at-least-once.
7. Calendar special cards are filtered by the configured game-timezone month after
   rarity is selected, so their normal rarity weights remain unchanged.
8. Friends special cards are included only when the Telegram update comes from a
   `group` or `supergroup`; private-chat rolls exclude them after rarity selection.
9. Optional paired `availableFrom` / `availableThrough` ISO dates define an
   inclusive drop window. Pack openings pass the current local date in
   `purrrfolio.game-timezone`; free-card claims use their claim timestamp's local
   date in that same zone. The date window, Calendar month and Friends group
   restrictions are combined after rarity selection. Halloween 2026 uses
   2026-10-15 through 2026-11-15 and is available in both chat types. Expiry does
   not remove owned cards or alter persisted pack-opening receipts on retries.

Production verification on 2026-10-26: `purrrfolio:pack-async-20261026-67d27c862106`
was deployed on HDC with Flyway V23 and healthy readiness. The affected group had
60-second slow mode. Its pending opening reached `COMPLETE` through all five
steps while preserving one pack debit and three acquired cards. All 185 tests
passed, including persisted `retry_after`, resuming after restart, and commands
continuing while a delivery request is blocked. Each of the deployed JAR's 792
file entries was verified against the tested build.

### Stars purchase

1. `/buy` sends a buyer-bound Telegram Stars invoice (XTR, 5/12/16/25 Stars for 1/3/5/10 packs). Its payload is authenticated with HMAC so the buyer, pack count, and price cannot be altered.
2. `pre_checkout_query` is answered OK only after buyer, payload, currency, and amount validation.
3. `successful_payment` revalidates the order and atomically inserts `payments` + one positive `pack_ledger` row. Telegram retries are idempotent by charge id.
4. `/paysupport` lists completed purchases without an existing support request and creates one persisted request per payment.
5. The private `ADMIN_TG_ID` can `/refund`, `/reject`, or `/ask`; users answer requests for information with `/answer`.
6. A confirmed refund calls Telegram first, then atomically marks the payment/request refunded and writes one negative `pack_ledger` reversal. If purchased packs were already opened, the ledger may become negative so future grants repay the refunded entitlement.

### Theme completion

1. `/collection` reads owned unique cards per theme from `user_cards` (10 collections per page).
2. Gallery navigation shows only opened cards; duplicates expose trade/market buttons.
3. Receiving cards and opening `/collection` both check for newly completed collections.
4. A successful claim and its five-pack `collection_completion` ledger grant commit atomically for the current catalog-card-set hash.

### Pack crafter

1. `/craft` shows `craft_points` balance and duplicates priced by rarity (1/2/3/4/5).
2. Each tap burns one duplicate copy and adds points via `CraftPolicy.addPoints`.
3. Every 15 points → 1 pack into `pack_ledger` (source=craft), overflow carries over.

### Trading

1. Seller must own at least two copies (`TradePolicy.MIN_DUPLICATES_TO_TRADE`).
2. Card copy leaves inventory into `random_trade_pool` with WAITING status.
3. First waiting card of another player with a different card id matches → both cards dealt out, MATCHED.
4. Waiting entries return via «↩️ Return» (CANCELLED + inventory credit).

### Marketplace

1. Seller lists duplicate → `market_listings` row, one copy removed from inventory.
2. Seller can return the card (`CANCELLED` + inventory credit).
3. Buyer picks a foreign listing, chooses one of their own listings as offer → `trade_offers` PENDING.
4. Only the target-card owner can accept or reject. Acceptance locks both active
   listings and atomically moves both escrowed cards before marking them SOLD.
5. Exchange results are sent only to the two listing owners, in each owner's language.
6. Own and foreign listing lists are paginated 5 per page (`m:my:<page>`, `m:brw:<page>`;
   offer picking paginates the seller's own lots via `m:pick:<target>:<page>`).
7. `game/MarketListingExpiryService` runs daily at ~16:00 server time (`@Scheduled(cron = "0 0 16 * * *")`):
   ACTIVE listings with `created_at` older than 7 days are cancelled in 200-row batches
   (pending offers on them are CANCELLED, cards credited back), and each seller gets one
   aggregated notification in their language (lists truncated with a "…and N more" tail).
   Counter `purrrfolio.market.expired` tracks returned cards.

### Player reminders and chat menus

`game/NotificationService` polls PostgreSQL every minute (100 players per tick
by default). After 12:00 in the game timezone, `NotificationRepository.preparePacks`
atomically claims the current date in `notification_daily_runs` and snapshots
eligible pack balances into `users.pack_notification_due_date`. Later grants do
not trigger same-day reminders; current balances are checked again before sending.
Downtime catches up the current day's snapshot without replaying past days.

The free-card cycle is `last_free_card_at`, or `created_at` for the first card.
`free_card_notified_for` starts NULL for existing and new players, is set after
delivery. `free_card_reminded_at` enables repeats every seven days; both markers are cleared
atomically by the next successful free-card claim. This
covers overdue cards without a separate queue, Redis, or in-memory timers.
Preferences (`notifications_enabled`, `notification_snooze_until`), retry time,
and delivery markers live in PostgreSQL. No reminder writes `updated_at`, so
background delivery does not count as player activity.

Each send locks one user with `FOR UPDATE SKIP LOCKED`, rechecks availability and
preferences, sends the combined localized message when appropriate, and records
success before committing. Claims, pack openings and preference updates serialize
on the same row. This prevents concurrent sends and normal restart duplicates;
the existing Telegram accept-before-local-commit crash window remains at-least-once.
Temporary failures retain pending state and back off at least 5 minutes, respecting
longer Telegram `retry_after`. `NotificationPacer` waits at least 250 ms between completion of one reminder attempt
and the next attempt per instance by default (`send-interval-ms`, forwarded through
Compose as `NOTIFICATIONS_SEND_INTERVAL_MS`). It uses a monotonic clock, waits
before acquiring a player lock, serializes batch calls in one instance,
and preserves the full quiet interval even after slow requests or failures.

A Telegram 429 stops the batch immediately. `notification_dispatch_state.paused_until`
stores a shared reminder pause for `retry_after` seconds from receipt of the error;
missing `retry_after` uses `retry-minutes` as fallback. Workers check this state
before each recipient, and a restart cannot bypass the pause. Longer pauses are
never shortened. Remaining recipients keep their pending state and resume on a
later tick. Individual failed recipients also retain their existing retry delay.
`purrrfolio.notification{result=...}` counts outcomes, including `rate_limited`
and `paused`. The conservative pacing leaves headroom below the
[Telegram broadcast limit](https://core.telegram.org/bots/faq#my-bot-is-hitting-limits-how-do-i-avoid-this).

`TelegramClient` persists terminal private-message/photo failures in
`users.telegram_blocked_at`; subsequent calls fail locally with the existing
unreachable-recipient classification, preserving marketplace compensation logic
without another HTTP request. Incoming private messages/callbacks or unblocking
`my_chat_member` updates clear the marker. Group activity does not. A group-only
player who has never started the bot is attempted once and then excluded.

The private reply keyboard remains. The client replaces reply keyboards and
ordinary markup in negative-ID group chats with `ReplyKeyboardRemove`; contextual
inline buttons remain. `/help` explicitly removes legacy group keyboards, and
`/menu` summons inline navigation. See [Telegram keyboard investigation](docs/telegram-keyboards.md)
for API constraints and remaining real-client acceptance checks.

### Mini App request

1. Telegram opens `/app` with `Telegram.WebApp.initData`.
2. The client sends `initData` in `X-Telegram-Init-Data` on every call to `/api/miniapp/**`.
   It never sends a player id.
3. `MiniAppAuthService` verifies the HMAC with the bot token, checks `auth_date`
   freshness, and resolves `telegram_user_id` to the existing player, creating one with
   the same registration path as the bot on first launch.
4. Mutating calls carry a client-generated `operationId`. `MiniAppOperationRepository`
   stores the serialized result under `(user_id, operation_id)` in one transaction with
   the gameplay change, so a retry returns the stored result instead of repeating it.
5. Pack opening and free-card claims keep their own receipts: the operation id is stored
   in the same transaction as the debit and grant rather than in a second receipt.
6. Group screens (`/rank`, `/raffle`) require a `chatId` and verify membership through
   `getChatMember`; a chat id in the launch link is only a hint. Pack and free-card calls
   accept the same hint and only pass `fromGroupChat=true` after a successful membership
   check, so Friends-only cards never drop from a personal launch.
7. `/raffle` tracks the verified member and calls `GameService.runGroupRaffleIfDue`, the
   same routine the bot uses after group commands. The advisory chat lock and 24h window
   re-check make concurrent bot/Mini App triggers safe.
8. Mini App logs identify players by internal id and never write raw `initData`, bot
   tokens or payment payloads. Purchases, refunds and marketplace settlement emit the
   same `GameMetrics` counters and gauges as the bot, so both clients are observable
   through one dashboard.

Gameplay mutations delegate to the same services as the bot: `PackOpeningTransactionService`,
`FreeCardClaimTransactionService`, `CraftService`, `RandomTradeService` and `MarketService`.
`MiniAppQueryService` builds read models from the same repositories. There is no parallel
inventory or economy.

## Localization

All player-facing copy is centralized in `i18n/Messages.kt` as EN/RU keyed strings, resolved through `Messages.t(key, locale, vararg args)`.

- New players default to English; `users.language` is set to Russian only when their Telegram `language_code` starts with `ru`.
- `/language` opens an inline keyboard (`lang:en` / `lang:ru` callbacks) that persists the choice via `UserRepository.updateLanguage`.
- Card, theme, and pack display names are localized via the `nameFor(locale)` extensions in `i18n/LocalizedNames.kt`; rarity labels via `CardRarity.labelEn`/`labelRu`.
- Common actions can be routed from slash commands, reply/inline buttons, or exact
  plain-word aliases in Russian and English. Free-card aliases include the common
  cat words documented in `/help`.

## Persistence

PostgreSQL schema is defined in `src/main/resources/db/migration/` (currently V1–V25). V1 is the legacy fish schema; V3 introduces the command-only Stars schema; later migrations fix card/ledger types and add free-card timing, crafting, registration attribution, payment support, versioned collection rewards, group raffles, update-claim lifecycle, idempotent pack-opening receipts, referral rewards, persisted Telegram card file ids, the capped-referrer reward flag, the private TikTok review schema (`V18`), durable notification preferences/delivery state and daily pack snapshots (`V19`), the shared notification dispatch pause (`V20`), acquisition history/free-card receipts/cumulative XP with an estimated historical backfill (`V21`), weekly free-card reminder timestamps (`V22`), durable pack delivery jobs and chat dispatch timing (`V23`), shared web-client operation receipts (`V24`), browser sessions (`V25`), and the market-listing expiry backfill/index (`V17`: `created_at IS NULL → NOW()`, index on `(status, created_at)`).

Main tables:

- `users`
- `user_cards` (TEXT `card_id` matching `catalog/cards.json`)
- `pack_ledger` (positive grants, negative `opened` consumption rows)
- `collection_completion_rewards` (one claim per user, theme and catalog-card-set hash)
- `random_trade_pool`
- `market_listings`
- `trade_offers`
- `payments`
- `payment_support_requests`
- `processed_telegram_updates`
- `pack_opening_receipts`
- `pack_delivery_jobs`
- `telegram_chat_delivery_state`
- `referral_rewards` (one immutable reward claim per referred user, including whether the referrer was inside the monthly cap)
- `telegram_card_files` (reusable Telegram `file_id` per catalog card for inline sharing)
- `group_chat_members`
- `group_raffles`
- `group_raffle_winners`
- `miniapp_operations` (one stored result per player and client operation id)

## Catalog and Assets

Card definitions live in `src/main/resources/catalog/cards.json`. Card art is
model-generated: one standalone 1024×1536 PNG per card in `assets/cards/`,
mirrored to `src/main/resources/static/assets/cards/`. Prompts and seeds are
recorded in `docs/source/card-art-prompts.md`; the full card/collection roster
with RU/EN names lives in `docs/collections.md`. Keep both PNG trees in sync
after art changes.

Approved inner-art style anchors are Sleepy, Taxi Cab, March and Rooftop Kitty
under `assets/cards/`. Choose the rarity frame separately; March contributes
scene/style only, without transferring Calendar medallions or foil to ordinary
cards or another Special collection.

Special collection markers have their own locked master image under
`assets/special-markers/`, mirrored to
`src/main/resources/static/assets/special-markers/`. The same image reference
defines the marker identity, palette, outline, size and upper-right placement
for every rarity in one collection. The owner requires model-only card edits;
script overlays are not part of this art workflow. Generated results must be
visually checked against the master rather than accepting per-card variations.

The Christmas & New Year, Valentine’s Day, and St. Patrick’s Day collections
use the same one-time date windows and receipt handling as Halloween. Their
inclusive dates and primary marker references are recorded in the
[implementation spec](docs/implementation-spec.md).

Collection completion rewards are evaluated against this JSON catalog. A
SHA-256 hash of each collection's sorted card ids is stored with the reward
claim, so catalog expansion creates a new eligible version without duplicating
rewards for the unchanged version. The claim and its `collection_completion`
pack-ledger entry are committed atomically.

## Configuration

Application settings are in `src/main/resources/application.yml` under the `purrrfolio.*` prefix:

- `purrrfolio.telegram.*` — bot token, webhook secret, username
- `purrrfolio.telegram.admin-tg-id` / `ADMIN_TG_ID` — private admin identity for payment refunds
- `purrrfolio.telegram.payment-payload-secret` / `PAYMENT_PAYLOAD_SECRET` — HMAC key for Stars orders; a blank value falls back to the webhook secret
- `purrrfolio.economy.*` — starter packs, referral bonus packs (`REFERRAL_BONUS_PACKS`, default 5), monthly rewarded-referral cap (`REFERRAL_MONTHLY_LIMIT`, default 10), free-card interval, cards per pack, and Stars bundle prices
- `purrrfolio.miniapp.*` — `MINIAPP_ENABLED` (off by default in production), `MINIAPP_MAX_AUTH_AGE_SECONDS`, `MINIAPP_PAGE_SIZE`, and the local-only `MINIAPP_DEV_TELEGRAM_ID`
- `purrrfolio.web.*` — `WEB_CLIENT_ENABLED` (off by default), `WEB_CLIENT_PAGE_SIZE`, `WEB_CLIENT_LOGIN_PER_MINUTE` and `WEB_CLIENT_MUTATIONS_PER_MINUTE`
- `purrrfolio.marketing.admin-token` / `MARKETING_ADMIN_TOKEN` — private token required to open marketing integrations such as `/go/tiktok`
- `purrrfolio.marketing.tiktok.*` — TikTok Developer client key/secret, redirect URI, requested scopes, and demo video URL used by the private TikTok API review flow

Local overrides: copy `application-local.example.yml` to `application-local.yml` (gitignored).

## Operations

- **Schema updates.** Flyway runs on application startup and owns the schema
  (`V1`–`V25`). V23 adds pack delivery state, V24 adds `miniapp_operations`, and V25 adds `web_sessions`.
  Deploy the migrations with the matching application build. Never edit or
  renumber an applied migration; add a new one.
- **Deployment.** One Spring Boot process serves both web clients and the bot. It applies
  the normal migrations and uses the existing database, delivery and notification workers.
- **Alerts.** Scrape `:9090/actuator/prometheus`. Alert on `/health` failures, a growing
  `pack_delivery_jobs` backlog or stuck delivery rows, repeated Telegram 429s / the shared
  notification dispatch pause, `purrrfolio.stars.purchase{stage="failed"}` growth, and a
  drop in `purrrfolio.bot.command`, browser login rejection spikes (`purrrfolio.web.login`),
  or sustained latencies and 5xx responses in `http.server.requests` for `/api/miniapp/**`
  and `/api/web/**`. The Grafana board in
  `docs/grafana/` covers the main counters and database gauges.
- **Recovery.** A lost Mini App response is safe to retry with the same `operationId`;
  the stored result is returned. Pack delivery and notification queues survive restarts.
  Do not delete `miniapp_operations` or `pack_opening_receipts` to "fix" a stuck client
  retry: they are the idempotency ledger. Investigate the failed Telegram call or the
  player row instead.
- **Rollback.** Set `MINIAPP_ENABLED=false` or `WEB_CLIENT_ENABLED=false` and restart.
  The disabled routes return 404. Reset the Telegram menu in BotFather if it still points
  at a disabled Mini App. Keep the applied migrations and operation receipts.
- **Secrets and logs.** `initData`, bot tokens, payment payloads and TikTok tokens are
  never logged. Player-related logs use the internal user id.

## Private TikTok Marketing API Flow

`GET /go/tiktok` is a private, non-player-facing demo/admin page for TikTok
Developer review and future Codex-driven marketing automation. It is disabled
until `MARKETING_ADMIN_TOKEN`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, and a
redirect URI are configured. Without the admin cookie set by the login form,
state-changing API actions return `401`.

The page demonstrates the required end-to-end TikTok API flow:

1. Start OAuth with the configured scopes (`user.info.basic`, `video.upload`,
   `video.publish`, `video.list` by default).
2. Handle `/go/tiktok/oauth/callback`, validate one-time state, exchange the code
   for server-side tokens, and store them in PostgreSQL. Access tokens are
   refreshed server-side before API calls when they are close to expiry.
3. Query `creator_info` before direct posting.
4. Upload a public mp4 from the verified Purrrfolio domain with
   `PULL_FROM_URL`, either to the creator inbox (`video.upload`) or as a direct
   private post (`video.publish`, typically `SELF_ONLY` before production review).
5. Poll `/v2/post/publish/status/fetch/` and optionally call `/v2/video/list/`
   when the app has the Display API scope.

The bundled demo asset is served from
`/assets/marketing/purrrfolio-demo.mp4`; production can override it with
`TIKTOK_DEMO_VIDEO_URL`.

## Observability

- `GET /health` — liveness-style check on app port
- `GET /` — service metadata
- Spring Actuator on port `9090` — health probes and Prometheus metrics
- `observability/GameMetrics` — Micrometer counters (`purrrfolio.bot.command`,
  `purrrfolio.bot.callback`, `purrrfolio.registration`, `purrrfolio.stars.purchase`,
  `purrrfolio.pack.opened`, `purrrfolio.card.claimed`, `purrrfolio.craft.*`,
  `purrrfolio.trade.matched`, `purrrfolio.market.offer`) plus per-minute
  database gauges (players, registrations by source, packs by ledger source,
  Stars payments, craft bank, pool depth, market listings)
- Grafana board source: `docs/grafana/dashboard.json` (+ scrape snippet in
  `docs/grafana/README.md`); registration attribution comes from deep links
  (`t.me/<bot>?start=<source>`) stored in `users.registration_source`

## Known Reliability Boundaries and Next Engineering Steps

1. Telegram delivery remains at-least-once: the pack receipt prevents another debit or card grant, but a process crash after Telegram accepts a message and before local completion can duplicate a reveal on retry.
2. Testcontainers PostgreSQL coverage exists for registration, pack opening, Mini App
   authentication/isolation, pack and free-card idempotency, crafting, random trades,
   marketplace settlement, payment support, and concurrent group raffles (including a
   bot-command race). Notification delivery still needs the same depth.
3. The Mini App has no offline cache: it always reads current server state, so a network
   loss shows a retry screen instead of stale cards.


### Acquisition history and XP

`UserCardRepository` records inventory credits in `card_acquisitions`; only
`addDrawnCards` awards rarity XP. Transfers and escrow returns use explicit sources
and zero XP. A transaction template on the same DataSource joins the caller's Spring
transaction and commits inventory/history/XP together even for direct credit calls.
`PackOpeningTransactionService` includes this grant in the pack debit/reward/receipt
transaction. `FreeCardClaimTransactionService` locks the player and commits the
cooldown, grant, completion reward and `free_card_receipts` together. Receipt replay
restores the cards without another draw, even after the next free-card timer expires.

The V21 frozen-catalog backfill imports exact retained pack receipts and only the
per-card surplus of surviving holdings including escrow as an estimated baseline.
Unknown card IDs fail migration. Future acquisitions preserve their XP snapshot;
future policy/catalog changes cannot reinterpret earned XP. `users.xp` is the
materialized sum of acquisition quantity × xp_each. Refunds leave both intact.

`ChatLeaderboardRepository` joins only the requested chat's known roster to XP.
`ChatLeaderboardService` checks requester and candidate membership live, emits only
verified human players and current first names, and ranks ties as 1,1,3. Group-only
routing and chat-bound pagination prevent private/global query paths. Lookup work
is bounded to 100 known players, a 20-second inter-call deadline, and one active
request per process; larger rosters fail closed. Names are rendered without markup,
control characters or profile links. See [privacy review](docs/xp-and-chat-ranking.md).

Free-card notification eligibility includes a seven-day repeat from the last accepted
send; the timestamp commits under the same user lock as the cycle marker. A new claim
clears both. Snoozes/opt-outs/blocks/retry_after/pacing remain applicable to all repeats.
Database gauges `purrrfolio.xp.total` and `purrrfolio.card.acquisitions.total` expose only
aggregates; XP/rank command and rank callback counters use bounded labels.
