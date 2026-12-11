# Mini App and browser pilot

Spring Boot serves `/app/`, `/web/` and their APIs from the same build as the bot.
For a pilot, use a dedicated PostgreSQL database and the `@PoGoVoteBot` test bot.
For public rollout, use the production bot and its production database.

## 1. Test deploy prerequisites

1. A public HTTPS origin that reaches this service, for example a tunnel in front of
   `:8080` for a test bot. Telegram rejects plain HTTP Mini App URLs.
2. The test bot token, webhook secret and payment payload secret.
3. Build `./gradlew test bootJar`. Copy the executable JAR to a release-specific path
   before running it with the `prod` profile, or build the `Dockerfile` image.
   Verify PostgreSQL migrations through V28.
4. Set `PUBLIC_BASE_URL` to the HTTPS origin, `TELEGRAM_BOT_USERNAME` to the test bot,
   and enable `MINIAPP_ENABLED=true` and `WEB_CLIENT_ENABLED=true`. Test browser login
   through BotFather `/setdomain` for that hostname. Set the webhook to `$PUBLIC_BASE_URL/bot`
   with the same `TELEGRAM_WEBHOOK_SECRET` configured in the runtime. Keep polling off when
   using the webhook and `MINIAPP_DEV_TELEGRAM_ID=0` outside local development.
5. Restart once so `MiniAppMenuRegistrar` registers the menu button. If it was skipped,
   check that the origin starts with `https://` and the bot token is configured.

## 2. Pilot checklist

Record the result of each item for the test deploy:

- Bot menu button opens `/app`; the session is created without a second registration.
- `/web/` opens in a normal browser. Sign in with the same Telegram account and compare
  balance, XP, packs and inventory with the Mini App after claiming a card.
- Register a browser account with a username and password. Open a starter pack, sign out and
  sign back in. Confirm that an unlinked account is asked to connect Telegram for Stars.
  Link a Telegram identity new to this database and confirm that the Mini App sees the same progress.
- Check mobile and desktop layout, browser sign-out, a shared card preview and a fresh
  browser sign-in following its referral link.
- Empty account sees starter packs; an existing bot account sees the same album, XP,
  packs and craft points.
- Album → collection → card, pack reveal, free card, craft, random trade, market,
  Stars invoice (test), payment support, sharing and referrals.
- XP/history and settings (EN/RU, 10h/1d/3d/off) match the bot after a reload.
- Group launch from a test group: ranking, raffle and Friends-only draws; a personal
  launch never shows another group's data.
- Repeat a pack/craft/trade/market operation after a forced network error: no second
  debit, card, pack or settlement.
- Roll back with `MINIAPP_ENABLED=false`, restart, and confirm the bot still answers and
  `/api/miniapp/**` rejects requests. Re-enable and confirm the same player state.

## 3. Monitoring during the pilot

- `/health` and Actuator on `:9090`.
- 5xx rate and latency on `/api/miniapp/**`; auth rejections (logged reason only, never
  raw `initData`).
- `pack_delivery_jobs` backlog and shared notification dispatch pauses.
- `purrrfolio.stars.purchase` stages, `purrrfolio.stars.payments` by status,
  `purrrfolio.market.offer` stages and the registration/source gauges.
- No secret, token, payment payload or `initData` value in logs.

## 4. Rollback

- Set `MINIAPP_ENABLED=false` or `WEB_CLIENT_ENABLED=false` and restart. The affected
  client routes return 404 while the bot keeps running. Reset the menu button in BotFather
  when disabling the Mini App.
- Version: redeploy the previous build. Keep the additive migrations applied; rolling the
  schema back would orphan stored operation receipts.
- Public enablement: a separate owner decision after the pilot checklist, the automated
  matrix in [acceptance.md](acceptance.md) and the full-release acceptance are green.

## CDN cache for card art

`/assets/cards/**` is public. The origin sends `Cache-Control: public` with a one-hour
browser lifetime and a one-day shared-cache lifetime (`s-maxage`). Cloudflare normally
caches PNG on a proxied zone. If an existing rule bypasses the cache, scope an eligible
cache rule to the Purrrfolio hostname and paths beginning `/assets/cards/`, with both
TTLs respecting origin headers. Keep personalized responses outside the rule.

Send two GET requests for the same PNG via the proxied hostname. Check
`CF-Cache-Status: HIT` on a repeat from the same location. After replacing a card image
at the same URL, purge that URL to refresh the CDN before its normal expiry.

## 5. Pilot vs public release

The pilot uses a test bot and a test HTTPS origin. Public enablement requires the owner's
approval, the production HTTPS origin, a production menu button, and the full parity gate
(PUR-27) closed. Do not widen a pilot flag to production as part of a routine deploy.
