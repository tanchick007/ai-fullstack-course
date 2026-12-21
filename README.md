# Telegram bot

A Telegram bot on Node.js and [Hono](https://hono.dev). It receives messages over a webhook, converts currencies, shows the current weather, tells jokes, sends dog photos and gives advice; on any other message it suggests the available commands.

> **Project direction:** this bot is the starting point for a Telegram interface to a CRM system. The current commands (currency conversion, weather) exercise the architecture; CRM features will be added on top of it in the same `presentation` → `application` → `adapters` structure.

## Commands

| Command | What it does | External service |
|---|---|---|
| `/start` | Greeting by the user's first name, with an example of each command | — |
| `/convert <amount> <from> <to>` | Converts the amount between two currencies; shows the rate and its date | [Frankfurter](https://frankfurter.dev) (no key) |
| `/weather <city>` | Current weather in a city: local time, description, temperature, "feels like", wind, humidity | [WeatherAPI.com](https://www.weatherapi.com) (API key required) |
| `/joke [category]` | A random safe joke (JokeAPI safe mode), from any category or the given one (`/joke programming`, case-insensitive). The joke is sent as is, in English; the other replies are in Russian | [JokeAPI](https://v2.jokeapi.dev) (no key) |
| `/dog` | A random dog photo as a picture in the chat, no caption; words after the command are ignored | [Dog CEO](https://dog.ceo/dog-api/) (no key) |
| `/advice [word]` | A random piece of advice; with an English word, a random one of the pieces of advice containing it (`/advice love`, case-insensitive). The advice is sent as is, in English | [Advice Slip](https://api.adviceslip.com) (no key) |
| anything else (text, unknown command, sticker, photo) | "Рад буду помочь, выбери команду" and the list of `/convert`, `/weather`, `/joke`, `/dog` and `/advice` | — |

Examples: `/convert 100 USD EUR`, `/convert 12,5 eur rub`, `/weather Минск`, `/weather New York`, `/joke`, `/joke programming`, `/dog`, `/advice`, `/advice love`.

Commands are case-insensitive and accept the bot-name suffix in groups (`/convert@MyBot 100 USD EUR`); extra spaces are ignored. Edited messages get no reply. The bot replies in Russian. Requirements: [docs/specs/](docs/specs/); user scenarios: [docs/use-cases/](docs/use-cases/).

## Setup and running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the template [`.env.example`](.env.example) to `.env` in the project root and fill in the bot token, the webhook secret (1–256 chars: `A-Z a-z 0-9 _ -`) and the [WeatherAPI.com key](https://www.weatherapi.com/my/); the service addresses are already filled in. See [Configuration](#configuration) for every variable.

   ```bash
   cp .env.example .env
   ```

3. Start the tunnel and copy the address it prints, like `https://<random-name>.trycloudflare.com`:

   ```bash
   npm run tunnel
   ```

4. Put that address into `PUBLIC_URL` in `.env.local` in the project root (git-ignored, loaded after `.env`), then start the bot in another terminal. A quick-tunnel address changes every time `cloudflared` restarts, so update `.env.local` and restart the bot after each tunnel restart.

   ```bash
   echo 'PUBLIC_URL=https://<random-name>.trycloudflare.com' > .env.local
   npm start
   ```

   The log should show `setWebhook: { ok: true, result: true, ... }`. The bot listens on `PORT` (3000 by default, see [Configuration](#configuration)); if you change it, change the port in the `tunnel` script in `package.json` too, it is fixed to 3000.

5. Send `/start` to your bot. To check that the server is up without Telegram, open `/health`: it answers `200 {"status":"ok"}`.

   ```bash
   curl http://localhost:3000/health
   ```

## Configuration

All settings come from environment variables. `src/config.mjs` reads them into one `config` object; nothing else reads `process.env` for them. Locally `npm start` loads `.env` and then `.env.local` (both git-ignored, template: [`.env.example`](.env.example)). Write plain `KEY=value` lines, without quotes or `;`.

| Variable | What it is | Secret |
|---|---|---|
| `TELEGRAM_TOKEN` | Bot token from @BotFather | yes |
| `TELEGRAM_WEBHOOK_SECRET` | Random string (1–256 chars: `A-Z a-z 0-9 _ -`); Telegram sends it in a header, requests without it get `401` | yes |
| `WEATHER_API_KEY` | [WeatherAPI.com](https://www.weatherapi.com/my/) key for `/weather` | yes |
| `PUBLIC_URL` | Public HTTPS address of the bot, no trailing slash; the webhook is registered at `<PUBLIC_URL>/telegram/webhook` on startup | no |
| `JOKE_API_URL` | JokeAPI address, `https://v2.jokeapi.dev` | no |
| `DOG_API_URL` | Dog CEO API address, `https://dog.ceo/api` | no |
| `ADVICE_API_URL` | Advice Slip address, `https://api.adviceslip.com` | no |
| `PORT` | HTTP port, optional: `3000` if not set. Render sets it itself in production; locally the `tunnel` script in `package.json` expects 3000 | no |

All variables except `PORT` are required: if any is missing or empty, the bot prints the names of the missing settings (never their values) and exits with code 1 before starting the server. Secrets are never committed or logged; only `.env.example` with empty secret values is in git.

## Deployment

Production runs on [Render.com](https://render.com) as a web service described by the Blueprint [`render.yaml`](render.yaml):

- **Build and start:** `npm ci`, then `npm start` on Node.js 24 (free plan).
- **Health check:** Render calls `GET /health` and switches traffic to a new deploy only after it answers `200`.
- **Auto-deploy:** every push to the branch redeploys the service, except commits that change only `docs/**` or Markdown files (`buildFilter.ignoredPaths`). A commit message with `[skip render]` skips the deploy too.
- **Environment:** the service addresses are set in `render.yaml`. The secrets and `PUBLIC_URL` are marked `sync: false`: Render asks for them when the Blueprint is created, and they live only in the service's Environment settings, never in the repository.
- **Webhook:** on every start the bot calls `setWebhook` with `PUBLIC_URL`, so after the first deploy set `PUBLIC_URL` to the service's `https://<service>.onrender.com` address and redeploy.
- **Check:** `curl https://<service>.onrender.com/health` answers `200 {"status":"ok"}`; then send `/start` to the bot.

The free plan sleeps after 15 minutes without requests: the first message after that waits about a minute, and Telegram retries it.

## Project structure

The project deliberately uses a simplified three-layer architecture. Dependencies go one way only: `index.mjs` → `presentation` → `application` → `adapters`.

```
src/
  index.mjs        entry point: HTTP server, webhook registration
  config.mjs       settings and secrets from environment variables
  presentation/    routers (webhook, /health) and presenters with reply texts
  application/     use cases, one per command
  adapters/        clients for Telegram and the external APIs
docs/
  specs/           requirements (in Russian)
  use-cases/       user scenarios (PlantUML)
  c4/              C4 diagrams (PlantUML)
.env.example       template for .env and .env.local (both git-ignored)
AGENTS.md          architecture rules and the full list of objects
```

Each command has a use case `application/<name>-use-case.mjs` and a presenter `presentation/<name>-presenter.mjs`, plus an adapter `adapters/<service>-api-client.mjs` if it calls an external service.

Rules the code follows:

- Each module exports one object literal (`export const name = { ... }`): no classes, no dependency injection. The file is named after the object in kebab-case (`telegramApiClient` → `telegram-api-client.mjs`).
- Adapters only call external APIs and return raw data. They report an unknown city, an unknown currency or no matching joke as `null`, and throw on any other error.
- Use cases hold the business scenario: what to send and to whom. The wording of every reply lives in the use case's presenter (`presentation/...-presenter.mjs`). For now the use case calls its presenter directly; this will be inverted via ports later (see AGENTS.md).
- Settings and secrets come from `.env` / `.env.local` through the `config` object in `src/config.mjs`, which reads them from `process.env`. The secrets are used only in `adapters/` (plus the webhook secret in the router). The WeatherAPI request URL contains the key, so it is never logged.

### Adding a new command

1. If it needs an external service, add an adapter `src/adapters/<service>-api-client.mjs` that returns raw data.
2. Add a presenter `src/presentation/<name>-presenter.mjs` with one method per reply (data in, string out, in Russian).
3. Add a use case `src/application/<name>-use-case.mjs` with `execute(update, input)`: check the input, call the adapter, pick the reply from the presenter, call `telegramApiClient.sendMessage`.
4. Add one line to `dispatch` in `src/presentation/telegram-webhook-router.mjs` (parse the command text into named input there).
5. Add the command to the greeting in `src/presentation/start-greeting-presenter.mjs` and to the list in `src/presentation/default-reply-presenter.mjs`.

See [AGENTS.md](AGENTS.md) for details.

## Documentation

Requirements in [`docs/specs/`](docs/specs/) (in Russian), one spec per feature:

- `01-currency-exchange.md`: `/convert`, the greeting and the default reply
- `02-weather.md`: `/weather`
- `03-joke.md`: `/joke`
- `04-dog.md`: `/dog`
- `05-advice.md`: `/advice`

User scenarios in [`docs/use-cases/`](docs/use-cases/) (PlantUML sequence diagrams): one `uc-<use case>.puml` per command, with the success path and the error replies (wrong input, external service unavailable): `uc-start-greeting`, `uc-convert-currency`, `uc-weather`, `uc-joke`, `uc-dog`, `uc-advice`, `uc-default-reply`. Each one has a matching component view `docs/c4/03-component-<use case>.puml`.

C4 diagrams in [`docs/c4/`](docs/c4/):

- `01-context.puml`: the bot, its users and external systems
- `02-container.puml`: the bot backend in production (Render.com) and the external services it calls
- `03-component.puml`: overview of all objects by layer; repeated calls (sending replies, taking texts from presenters) are described in notes instead of drawn
- `03-component-<use case>.puml` (`convert-currency`, `weather`, `start-greeting`, `default-reply`, `joke`, `dog`, `advice`): the objects one use case touches, with all its calls
- `04-deployment-local.puml`: local development through a Cloudflare quick tunnel
- `04-deployment-production.puml`: production on Render.com (`render.yaml` Blueprint)

You can view them with, for example, the PlantUML extension for VS Code.

## Manual check

Send these messages to the bot; in a group, the bot-name suffix works the same way (`/joke@<bot name> programming`). For the "service unavailable" rows, set a wrong address for that service, e.g. `JOKE_API_URL=https://wrong.invalid` in `.env.local` locally or in the service's environment on Render, and restore it afterwards. Other commands must keep working meanwhile.

### `/start`

| Message | Expected reply |
|---|---|
| `/start` | `👋 Привет, <имя>! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и давать советы.` and the examples `/convert 100 USD EUR`, `/weather Минск`, `/joke programming`, `/dog`, `/advice love` |

### `/convert` and `/weather`

| Message | Expected reply |
|---|---|
| `/convert 100 USD EUR` | `💱 100 USD = … EUR` and the rate with its date |
| `/weather Минск` | `🌤 Минск, Беларусь (…)`, the weather and the wind, in Russian |

### `/joke`

Format hint below: `Формат: /joke или /joke <категория>` / `Например: /joke programming`.

| Message | Expected reply |
|---|---|
| `/joke` | `😄 ` and a joke in English: a one-part joke as one text, a two-part joke as setup, an empty line, delivery |
| `/joke programming`, `/joke PROGRAMMING` | `😄 ` and a joke from Programming |
| `/joke foo` (unknown category) | `❌ Не нашёл шуток в категории «foo».` + format hint |
| `/joke dark` (no safe jokes) | `❌ Не нашёл шуток в категории «dark».` + format hint |
| `/joke programming please` | `🤔 Не понял запрос.` + format hint |
| `/joke` with JokeAPI unavailable | `⚠️ Сервис шуток сейчас недоступен, попробуй позже.` |

### `/dog`

| Message | Expected reply |
|---|---|
| `/dog` (twice) | A photo in the chat, not a link, no caption; usually a different one each time |
| `/dog пожалуйста` | A photo; the extra word is ignored |
| `/dog` with Dog CEO unavailable | `⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.` |

The reply `⚠️ Не получилось отправить фото, попробуй ещё раз.` (Telegram could not send the photo) cannot be reproduced by hand without changing the code; it is described in the `/dog` spec and `docs/use-cases/uc-dog.puml`.

### `/advice`

Format hint below: `Формат: /advice или /advice <слово на английском>` / `Например: /advice love`.

| Message | Expected reply |
|---|---|
| `/advice` | `💡 ` and a piece of advice in English |
| `/advice love` (several times, more than 2 s apart) | `💡 ` and advice containing "love"; not always the same one |
| `/advice qwerty`, `/advice любовь` | `❌ Не нашёл советов по слову «qwerty».` (or «любовь») + format hint |
| `/advice love please` | `🤔 Не понял запрос.` + format hint |
| `/advice` with Advice Slip unavailable | `⚠️ Сервис советов сейчас недоступен, попробуй позже.` |

### Any other message

| Message | Expected reply |
|---|---|
| `привет`, `/foo`, a sticker | `Рад буду помочь, выбери команду:` and the lines for `/convert`, `/weather`, `/joke`, `/dog`, `/advice` (no `/start`) |

### Health check

| Request | Expected reply |
|---|---|
| `curl https://<service>/health` | `200` and `{"status":"ok"}` |
