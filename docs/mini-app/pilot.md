# Mini App pilot and release runbook

The Mini App is part of the existing deployable: Spring Boot serves `/app` and
`/api/miniapp/**` from the same build as the bot. A pilot therefore needs no second
service, queue or database. This runbook prepares a repeatable test deploy and keeps
pilot enablement separate from public enablement.

## 1. Test deploy prerequisites

1. A public HTTPS origin that reaches this service, for example a tunnel in front of
   `:8080` for a test bot. Telegram rejects plain HTTP Mini App URLs.
2. The test bot token, webhook secret and payment payload secret.
3. PostgreSQL and the normal Flyway run, including `V24__miniapp_operations.sql`.
4. `purrrfolio.miniapp.enabled=true`, `purrrfolio.public-base-url=<https origin>`,
   `MINIAPP_MAX_AUTH_AGE_SECONDS` and `MINIAPP_PAGE_SIZE` as needed.
   Keep `MINIAPP_DEV_TELEGRAM_ID=0` outside local development.
5. Restart once so `MiniAppMenuRegistrar` registers the menu button. If it was skipped,
   check that the origin starts with `https://` and the bot token is configured.

## 2. Pilot checklist

Record the result of each item for the test deploy:

- Bot menu button opens `/app`; the session is created without a second registration.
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

- Client/entry point: set `MINIAPP_ENABLED=false` and restart. The bot keeps running;
  API calls are rejected; no table is dropped and no player state changes. Reset the menu
  button in BotFather if needed.
- Version: redeploy the previous build. Keep the additive migrations applied; rolling the
  schema back would orphan stored operation receipts.
- Public enablement: a separate owner decision after the pilot checklist, the automated
  matrix in [acceptance.md](acceptance.md) and the full-release acceptance are green.

## 5. Pilot vs public release

The pilot uses a test bot and a test HTTPS origin. Public enablement requires the owner's
approval, the production HTTPS origin, a production menu button, and the full parity gate
(PUR-27) closed. Do not widen a pilot flag to production as part of a routine deploy.
