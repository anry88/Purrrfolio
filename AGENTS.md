# Учёт задач — 13 ноября 2026

По прямому решению владельца текущий трекер — Agent Tasklog, проект **PUR**
(`9c6951e7-2980-4765-ad57-f6ab754a6b09`). Для проектов и задач по умолчанию применять
`agent-tasklog-workflow`; Linear доступен только как архив по явному запросу.
Прежние указания ниже или в документах вести текущий учёт в Linear заменены этим
решением. Старый AND-ID искать по пометке происхождения в Tasklog. Месячные проекты
не создавать; самостоятельная работа получает отдельную задачу, а не запись в
комментарии. Чтение/оформление бэклога не означает начать все задачи в работу.

# Purrrfolio Agent Guide

AI-oriented repository guide for coding assistants and code-review tools.

## Documentation Split

- `README.md` is the human-facing product overview.
- `docs/product-overview.md` covers product intent and MVP scope.
- `docs/implementation-spec.md` is the authoritative gameplay and command spec for the command-only MVP.
- `docs/github-about.md` is the source of truth for GitHub About description and topics.
- `DOCUMENTATION.md` is the engineering architecture overview.
- Package-level notes live next to the code under `src/main/kotlin/com/anry88/purrrfolio/**`.

## Current State

- One backend serves the Telegram bot, the Telegram Mini App, and the browser client.
- Implemented today: JDBC persistence, Flyway migrations, retryable update claims, atomic registration/starter and monthly-capped referrer grants, concurrency-safe transactional pack openings, idempotent pack/free-card receipts, transactional free cards, cumulative rarity XP, persistent card-acquisition history, chat-scoped XP rankings, photo reveals and galleries, collection progress and versioned completion rewards, cached-photo inline card sharing with named referral links, crafting, random-trade matching, marketplace settlement, paginated market lists (5 per page), daily expiry returning 7-day-old listings to owners, Telegram Stars purchases/refunds, payment support, group raffles, campaign/referral-source attribution, private TikTok marketing API review flow, and metrics.
- The JSON catalog contains 453 cards in 24 collections, including Calendar, group-only Friends, and four date-limited Special collections. Standalone card art is mirrored into the runtime resources.
- Known gaps: Telegram delivery is at-least-once (a crash between Telegram accepting a message and the local acknowledgement can duplicate that message); PostgreSQL integration coverage does not yet cover every trade/payment/raffle path; referral abuse across multiple Telegram accounts is not identity-verified beyond one reward per newly registered account.
- Do not describe planned behavior as shipped until code and tests support the claim.

## Repository Map

- `src/main/kotlin/com/anry88/purrrfolio/catalog/`: JSON card/theme catalog and rarity weights.
- `src/main/kotlin/com/anry88/purrrfolio/collection/`: themed set progress formatting.
- `src/main/kotlin/com/anry88/purrrfolio/craft/`: duplicate-to-pack crafting policy.
- `src/main/kotlin/com/anry88/purrrfolio/i18n/`: localized player copy (EN/RU) and locale helpers.
- `src/main/kotlin/com/anry88/purrrfolio/pack/`: weighted pack roll logic.
- `src/main/kotlin/com/anry88/purrrfolio/repository/`: JDBC repositories for players, cards, packs, trades, payments, rewards, and raffles.
- `src/main/kotlin/com/anry88/purrrfolio/trade/`: trade/market models and policy constants.
- `src/main/kotlin/com/anry88/purrrfolio/telegram/`: Telegram client and update DTOs.
- `src/main/kotlin/com/anry88/purrrfolio/game/`: command routing and player-facing copy.
- `game/PackDeliveryWorker.kt` and `repository/PackDeliveryRepository.kt`: PostgreSQL-backed pack delivery steps and chat cooldowns; two dedicated delivery threads, no external queue.
- `game/NotificationService.kt` and `repository/NotificationRepository.kt`: PostgreSQL-backed player reminders and preferences; no external queue.
- `src/main/kotlin/com/anry88/purrrfolio/marketing/tiktok/`: private TikTok OAuth/content-posting demo flow for app review and marketing automation.
- `src/main/kotlin/com/anry88/purrrfolio/observability/`: Micrometer counters and database gauges.
- `src/main/kotlin/com/anry88/purrrfolio/web/`: health endpoints and webhook controller.
- `src/main/kotlin/com/anry88/purrrfolio/config/`: Spring configuration properties.
- `src/main/resources/catalog/cards.json`: starter cards, themes, and pack definitions.
- `src/main/resources/db/migration/`: PostgreSQL schema.
- `src/main/resources/static/assets/cards/`: card PNGs served to Telegram.
- `assets/cards/`: model-generated card art, one standalone 1024×1536 PNG per card (prompts in `docs/source/card-art-prompts.md`).
- `docs/source/`: original concept art and sprite sheet (legacy reference).

## Key Runtime Facts

- Runtime stack: Kotlin + Spring Boot + JDBC + Flyway + PostgreSQL.
- Player surfaces: Telegram bot commands and keyboards, `/app` with Telegram initData, and `/web` with Telegram Login or username/password and a server-side cookie session. Game state is keyed by `users.id`. Treat `users.telegram_user_id` as optional and send Telegram notifications only to linked players.
- There is no in-game currency. Pack availability is derived from positive and negative rows in `pack_ledger`; duplicate crafting uses `users.craft_points`.
- Card definitions, collection metadata, pack definitions, and rarity weights are data-driven through `cards.json`; economy timing and Stars prices live under `purrrfolio.economy.*` in application configuration.
- Optional paired `availableFrom` / `availableThrough` ISO dates limit new drops inclusively in the configured game timezone. Both pack and free-card rolls use the full local date; Calendar month and Friends group restrictions remain conjunctive. Existing owned cards and retry receipts are not filtered by the drop window.
- Pack openings enqueue delivery atomically with the receipt. Preserve the opening message and committed step cursor. Telegram 429 persists `retry_after` in `pack_delivery_jobs` and `telegram_chat_delivery_state`; never sleep on webhook/scheduler threads or repeat acknowledged steps. Workers lock job/chat rows, never player rows during HTTP. Successful steps are paced at 1.1 seconds privately / 3.1 seconds in groups.
- Webhook endpoint: `POST /bot` with `X-Telegram-Bot-Api-Secret-Token`.
- Persistent reply keyboards are private-only; group replies remove them. `/menu` summons inline actions; `/help` clears a legacy group keyboard.
- `/notifications` controls reminders (10h/24h/72h pause or permanent opt-out). Pack reminders snapshot positive balances daily at 12:00 game time; free-card reminders poll every minute, repeat every 7 days until claimed, and survive restarts, pauses, and concurrent workers. Terminal delivery failures persist in `users.telegram_blocked_at`, cleared only by private contact or an unblock update. Reminder attempts have a quiet interval of at least 250 ms after each client call per instance, waited before player locking; a Telegram 429 stops the batch and persists a shared dispatch pause in notification_dispatch_state, respecting retry_after across restarts.
- Actuator/prometheus on `${MANAGEMENT_PORT:9090}`.
- Secrets and privileged identifiers (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `PAYMENT_PAYLOAD_SECRET`, `ADMIN_TG_ID`, `MARKETING_ADMIN_TOKEN`, `TIKTOK_CLIENT_SECRET`, DB credentials) belong in environment or local profile files only.

## First Pass For Any Agent

1. Read [README.md](README.md), [AGENTS.md](AGENTS.md), [DOCUMENTATION.md](DOCUMENTATION.md), and [docs/implementation-spec.md](docs/implementation-spec.md).
2. Inspect the current branch and working tree before editing.
3. Prefer the smallest coherent change that matches the implementation spec.
4. Verify with `./gradlew test` after Kotlin changes.
5. If you change card art, regenerate with the image model per `docs/source/card-art-prompts.md` and keep `assets/cards/` in sync with `src/main/resources/static/assets/cards/`. No sprite sheets, no script rendering.
6. Each Special collection must use one locked, image-model-generated marker reference. Every card in that collection must preserve the same pictogram, face, colors, outline, size, and upper-right position regardless of rarity; different collections may use different markers. Save the master under `assets/special-markers/` and mirror it to runtime resources. Include it as an image reference in every generation/edit and compare every result against it before the first drop. The owner explicitly requires image-model-only edits: do not use script overlays to enforce marker identity. Rarity affects the outer frame, not the collection marker.
7. Approved style references are Sleepy (`sleepy.png`), Taxi Cab (`taxi-cab.png`), March (`march.png`), and Rooftop Kitty (`rooftop-kitty.png`) under `assets/cards/`. Choose a suitable reference for cat character, fur/material texture, light and scene depth; Sleepy is not the only allowed style anchor. Keep frame/rarity and collection marker roles explicit. March is a Calendar Special card: its calendar medallion and foil must not migrate to ordinary cards or another Special collection.

## Common Change Paths

### New card or theme

You usually need to touch:

- `src/main/resources/catalog/cards.json`
- card PNG in `assets/cards/` and `src/main/resources/static/assets/cards/`
- tests under `src/test/kotlin/com/anry88/purrrfolio/catalog/`

### Bot command behavior

You usually need to touch:

- `src/main/kotlin/com/anry88/purrrfolio/game/GameService.kt`
- `src/main/kotlin/com/anry88/purrrfolio/i18n/Messages.kt` (player-facing copy lives here, not in GameService)
- the relevant repository when persistence behavior changes

### Language and copy

New players default to English. Russian is auto-selected when the Telegram `language_code` starts with `ru`; `/language` switches at any time. The locale is stored in `users.language`. To change any player-facing text, edit `src/main/kotlin/com/anry88/purrrfolio/i18n/Messages.kt`. Menu button labels are matched case- and space-insensitively in both languages, so new button labels must stay emoji-prefixed (e.g. `🎁 Набор` / `🎁 Pack`).

Player replies should describe the game result or next action. Keep implementation, membership-verification and privacy-policy explanations in engineering documentation. Ranking replies show the title, player rows and navigation when needed.

### Economy or rarity

You usually need to touch:

- `src/main/kotlin/com/anry88/purrrfolio/catalog/CardRarity.kt`
- `src/main/kotlin/com/anry88/purrrfolio/pack/PackOpeningService.kt`
- `src/main/resources/catalog/cards.json`
- `docs/implementation-spec.md` if public rules change

### Trade or marketplace

You usually need to touch:

- `src/main/kotlin/com/anry88/purrrfolio/trade/`
- `src/main/resources/db/migration/` if schema changes are required
- `docs/implementation-spec.md`

## Task Commits

- One finished Agent Tasklog task is one commit on the working branch. Commit before
  calling `complete_task`, so Review points at an exact revision instead of a mixed
  working tree.
- Commit subject: `PUR-<n>: <short task title>`. The body states what changed, how it was
  verified (`./gradlew test`, `node --check <file>`), and any limitation that remains.
- Never mix two tasks in one commit. A shared prerequisite that has no task gets its own
  task first, or an explicitly scoped `chore:` commit.
- Push the branch after each task commit. Do not rewrite pushed history and do not commit
  secrets, `.env`, or `application-local.yml`.
- Build Purrrfolio release images on the Mac in local Docker Desktop, targeting `linux/amd64`.
  Send the finished image to HDC with `docker image save` and `docker image load`. Run image builds on the Mac for HDC releases.
- Stage any release tar on HDC under `D:\Apps\Purrrfolio\releases` and remove it after a verified load.
  Once the new container is healthy and both clients respond, remove superseded Purrrfolio
  release tags by name. Preserve the active release, one rollback image and every image referenced
  by a running or stopped container. Avoid accumulating archives, global prune commands and forced image removal.

## Update Rules

- If you change public product promises, update `README.md`.
- If you change MVP gameplay rules, update `docs/implementation-spec.md`.
- If you change architecture boundaries, update `DOCUMENTATION.md` and this file.
- Keep public claims honest: label planned features explicitly until implemented.
- Do not commit secrets, `.env`, or `application-local.yml`.

## XP and acquisition history

- Rarity XP: Common 1 / Uncommon 2 / Rare 3 / Epic 5 / Mythic 8 / Legendary 12; duplicates count.
- Fresh pack/free-card draws must call `UserCardRepository.addDrawnCards` inside the opening transaction.
  Inventory transfers and returns call `addCards` with their source and award zero XP. Never infer
  cumulative XP from present holdings or subtract it on refund/crafting.
- Every credit records `card_acquisitions`. Keep the V21 frozen catalog snapshot immutable;
  legacy_pack is receipt-backed, legacy_baseline is the approved estimate with unknown acquisition time.
- `/rank` stays group-only and chat-bound. Never fall back to global usernames, user IDs,
  another chat's roster or unverified membership; render current membership first_name as plain text.
