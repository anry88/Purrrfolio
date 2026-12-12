# Production release on HDC

The game runs on Home Data Center. Use the existing `purrrfolio-prod` Compose project in `D:\Apps\Purrrfolio\repo` and its `D:\Apps\Purrrfolio\env\prod.env`. Preserve the existing network aliases and volume mounts. The current production image before this release is `purrrfolio:pur-17-20261130-a0a29364b994` with PostgreSQL schema V23.

## Release candidate

- On the Mac, run `./gradlew test bootJar` with local Docker available for the PostgreSQL tests. Package the tested JAR with `Dockerfile.runtime` using `docker --context desktop-linux build --platform linux/amd64` and tag it `purrrfolio:release-<short SHA>`. Transfer that finished image to HDC with `docker image save` and `docker image load`.
- The site opens `/web/?lang=en&ref=tg-games` or `/web/?lang=ru&ref=tg-games` on `https://purrrfolio.tg-games.com`. The language selects the signed-out screen and the default for username registration. A signed-in profile uses its saved language.
- Set the production bot menu label to **Purrrfolio** with `https://purrrfolio.tg-games.com/app/`. The browser Telegram widget uses the same origin. Link `purrrfolio.tg-games.com` to the production bot in BotFather for the existing login widget.
- Keep the current webhook, payment payload secret, database, game settings and production bot credentials. Use `MINIAPP_DEV_TELEGRAM_ID=0` on HDC.

### Browser sign-in reports `Bot domain invalid`

The browser uses the [Telegram Login Widget](https://core.telegram.org/widgets/login-legacy#linking-your-domain-to-the-bot) for sign-in and account linking. The Mini App menu has its own URL setting.

1. In BotFather, send `/setdomain`, select `@PurrrfolioBot` and enter the bare hostname `purrrfolio.tg-games.com`.
2. Open the Telegram login button from `/web/`. The authorization page should name the host and `@PurrrfolioBot`. Check the Russian and English flows.
3. After authorization, verify the existing player's album. For a password account, use the Telegram connection action in settings and confirm that it keeps the same player ID.

## Rollout on HDC

1. Back up PostgreSQL with `pg_dump -Fc` and record the current app image, Compose file and `prod.env` in a private backup folder. Check the dump with `pg_restore --list`.
2. Use the candidate's `clients.override.yml` with the existing Compose file. The override supplies the image and client flags while preserving the existing runtime network and volumes. From PowerShell in `D:\Apps\Purrrfolio\repo`, use the staged image tag and override path.

   ```powershell
   $env:PURRRFOLIO_IMAGE = 'purrrfolio:release-<short SHA>'
   $env:WEB_CLIENT_ENABLED = 'true'
   $env:MINIAPP_ENABLED = 'false'
   $override = 'D:\Apps\Purrrfolio\releases\<short SHA>\clients.override.yml'
   docker compose --env-file ..\env\prod.env -f compose.yml -f $override up -d --no-deps --no-build app
   ```

3. Wait for a healthy app and Flyway V28. Check the bot, `/health`, an owned card image, `/web/` and `/api/web/launch`. Open both catalog buttons and verify browser sign-up, sign-in and an album read. Check that shop and purchase support use the expected production bot.
4. After browser smoke checks, enable `MINIAPP_ENABLED=true` and repeat the same Compose command. Verify the actual Telegram menu and an existing player's shared collection. Check logs, Actuator and HTTP status before announcing availability.

## Rollback

If the release binary is healthy and a client has a problem, set its flag to `false` and recreate only `app` with the same override. Turning off the Mini App also requires resetting its menu button in BotFather. Keep the migrated database when disabling a client.

V26 permits accounts without a Telegram ID. Once browser-only players exist, use the flag rollback on a binary that supports them. Reverting the older binary together with a pre-release database backup is a separate recovery decision because restoring the backup discards subsequent writes.
