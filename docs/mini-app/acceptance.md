# Mini App parity acceptance matrix

This matrix maps the PUR-21 parity gate to automated tests in this repository. It is the
evidence for the automated part of PUR-27; real-client checks that need a phone or desktop
Telegram installation are listed separately below and are not claimed as done.

Run everything with:

```bash
./gradlew test
```

Testcontainers tests run against PostgreSQL 16 and are skipped when Docker is unavailable
(`disabledWithoutDocker = true`), so a green local run requires Docker.

## Automated coverage

| Area | What is proven | Automated evidence |
| --- | --- | --- |
| Sign-in and account | initData HMAC, auth age, signature field, foreign token, missing/tampered hash, one player per Telegram id, same starter packs | `TelegramInitDataTest`, `MiniAppPostgresIntegrationTest` |
| Launch | `/app` redirect, static assets on the classpath, public launch hint, no token in the shell | `MiniAppPageControllerTest`, `MiniAppPostgresIntegrationTest` |
| Album and catalog | progress matches the bot inventory, no foreign or group data, Special cards retained, completion reward state from the shared ledger | `MiniAppPostgresIntegrationTest` |
| Pack opening | shared pack ledger, replay returns stored cards, bot/Mini App race debits once | `MiniAppPostgresIntegrationTest`, `PackOpeningPostgresIntegrationTest` |
| Free card | shared cooldown, replay, no second XP grant, race with the bot | `MiniAppPostgresIntegrationTest` |
| Craft | `CraftService`, last copy protected, one melt under a bot race | `MiniAppPostgresIntegrationTest`, `CraftService` tests |
| Random trade | shared pool, one copy never leaves twice, match/return races conserve cards | `MiniAppPostgresIntegrationTest` |
| Market | escrow once, offer/accept/reject, expired listing returns escrow and cancels offers, competing offers settle once, shared Telegram notifications | `MiniAppPostgresIntegrationTest`, `MarketListingExpiryServiceTest` |
| Stars shop | configured bundles, same signed payload as the bot, cancel/webhook/replay, exactly one credit | `MiniAppPostgresIntegrationTest`, `StarsPurchaseServiceTest`, `StarsPricingTest` |
| Payment support | only own payments, admin gate, request → ask → answer → reject, refund final once | `MiniAppPostgresIntegrationTest` |
| Sharing and referrals | named referral link, inline query format, cached photo and URL-photo fallback, foreign card refused, monthly cap, self-referral and relaunch | `MiniAppPostgresIntegrationTest`, `PackOpeningPostgresIntegrationTest`, `CardShareLinkServiceTest`, `TelegramInlineQueryResultPhotoTest` |
| XP, history, settings | cumulative XP, zero XP for transfers/returns, own history only, all reminder pauses, opt-out and re-enable, language persistence | `MiniAppPostgresIntegrationTest` |
| Groups | membership re-check, private chat rejected, own row marked, Friends drop only with verified membership, raffle isolation and concurrent bot/Mini App trigger | `MiniAppGroupServiceTest`, `MiniAppPostgresIntegrationTest`, `PackOpeningPostgresIntegrationTest` |
| Operations | V24 migration, operation receipts, rollback flag, shared observability counters | migrations, `DOCUMENTATION.md`, `README.md` |

## Manual-only checks (not done in this environment)

These require a real Telegram client and a publicly reachable HTTPS deployment:

- Open the app from the bot menu button on Telegram iOS, Android and Desktop.
- Existing and empty accounts, theme switching, slow network and reconnect/retry on a device.
- Keyboard and back-button behaviour, closing confirmation and native invoice sheet.
- Group launch from a real group/supergroup, including a member who leaves between launch
  and a pack/free-card request.
- Public HTTPS pilot URL and a real Stars sandbox payment.

Results from those checks still need to be recorded before the full release gate closes.
