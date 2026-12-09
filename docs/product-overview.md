# Purrrfolio Product Overview

`Purrrfolio` is a Telegram-first collectible card game about cozy kawaii cats. Players open card packs, complete themed sets, and trade duplicates — all through bot commands, without a Mini App.

The repository is intentionally scoped as a command-only MVP before any richer client surfaces are considered.

## Implemented Product Scope

The command-only backend currently supports:

- Telegram bot registration and persistent player profiles
- No in-game currency: 3 starter packs of 3 cards, 1 free single card every 3 hours, extra packs via Telegram Stars
- Six-tier card rarity with weighted pack rolls
- Themed collections with progress tracking
- Five free packs for each completed collection version; expanded collections can reward again
- Duplicate trading between players via a shared random-trade pool
- Simple card-for-card marketplace (list duplicates, offer listed cards, accept/reject)
- Static card art served from the backend and sent as Telegram photos
- Duplicate crafting into pack progress
- Telegram Stars pack purchases, payment support, and admin-approved refunds
- Daily group-chat pack raffles and group-only Friends cards
- RU/EN localization, campaign-source attribution, and gameplay metrics
- Compact first-run welcome, affected-collection progress after opening, and inline card sharing with referral rewards

The concept art in `docs/source/game-concept.png` also shows a decorated home, Mini App UI, and animated pack openings. Those are **not** part of the MVP and remain future ideas.

## Core Loop

1. Player runs `/start`; the bot detects RU from Telegram's language code or defaults to EN, atomically registers the player with 3 starter packs, and shows a dedicated open-pack button.
2. Player opens a fluffy pack with `/pack` and receives three cards.
3. New cards expand themed collection progress shown in `/collection`.
4. Duplicate cards become tradable through `/trade` or `/market`.
5. `/buy` adds more packs with Telegram Stars; a free single card drops every 3 hours.

## Current Boundaries

- The player surface is Telegram commands, reply keyboards, inline callbacks, and photo messages; there is no Mini App.
- The catalog contains 453 cards across 24 collections, including time-limited Halloween, Christmas & New Year, Valentine’s Day, and St. Patrick’s Day sets. The larger 1000-card content target remains future work.
- Card share buttons open Telegram's recipient chooser and publish a cached Telegram photo with a named `ref_<internal user id>` bot link, without printing the image or referral URL. A new player who starts through it receives the normal 3 starter packs plus 5 referral packs. The referrer receives 5 packs for the first 10 referred registrations per calendar month; newcomers after the cap still receive their full 8 packs. Existing accounts and repeated starts do not grant another reward.
- Registration and pack opening use PostgreSQL transaction boundaries and Testcontainers coverage. Telegram message delivery remains at-least-once, so a rare retry can duplicate a reveal even though the receipt prevents a second pack debit or card grant.

## Engagement Systems

- **Rarity chase** — legendary and special cards are intentionally scarce.
- **Set completion** — themes create medium-term goals beyond random pack openings.
- **Duplicate economy** — trading and marketplace turn bad luck into social interaction.
- **Free-card loop** — a single card every 3 hours plus Stars bundles bring the player back.
- **Seasonal specials** — calendar cards enter the normal rarity pools only during their matching month or season.
- **Social specials** — Friends cards enter the normal rarity pools only when a pack or free card is requested from a group chat.
- **Referral loop** — a shared card always gives a genuinely new referred player 5 extra packs; the referrer is rewarded for the first 10 successful registrations each calendar month.

## Monetization

Telegram Stars for pack bundles (1 pack = 5 Stars, 3 = 12, 5 = 16, 10 = 25). No other currency.

## Technical Shape

- Kotlin + Spring Boot modular monolith
- PostgreSQL + Flyway
- JSON-driven card/theme catalog
- Telegram webhook as the only player-facing runtime surface in phase 1
