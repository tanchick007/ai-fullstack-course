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

## Manual check

Send these messages to the bot (in a group, `/joke@<bot name> programming` works the same way). The service-failure rows need a wrong address for that service, e.g. `JOKE_API_URL=https://wrong.invalid` in `.env.local` locally or in the service's environment on Render; restore it afterwards.

| # | Scenario | Message | Expected reply |
|---|---|---|---|
| 1 | Greeting | `/start` | `👋 Привет, <имя>! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и давать советы.` and the examples `/convert 100 USD EUR`, `/weather Минск`, `/joke programming`, `/dog`, `/advice love` |
| 2 | Any other message | `привет` | `Рад буду помочь, выбери команду:` and the lines for `/convert`, `/weather`, `/joke`, `/dog`, `/advice` (no `/start`) |
| 3 | Random joke | `/joke` | `😄 ` and a joke in English: one-part as a single text, two-part as setup, an empty line, delivery |
| 4 | Joke from a category | `/joke programming` (also `/joke PROGRAMMING`) | `😄 ` and a joke from Programming |
| 5 | Unknown category | `/joke foo` | `❌ Не нашёл шуток в категории «foo».` + `Формат: /joke или /joke <категория>` / `Например: /joke programming` |
| 6 | No safe jokes in the category | `/joke dark` | `❌ Не нашёл шуток в категории «dark».` + format hint |
| 7 | Extra words | `/joke programming please` | `🤔 Не понял запрос.` + format hint |
| 8 | JokeAPI unavailable (wrong `JOKE_API_URL`) | `/joke` | `⚠️ Сервис шуток сейчас недоступен, попробуй позже.`; other commands keep working |
| 9 | Dog photo | `/dog` (twice) | A photo in the chat, not a link, no caption; usually a different one each time |
| 10 | Words after `/dog` | `/dog пожалуйста` | A photo, the extra word is ignored |
| 11 | Dog CEO unavailable (wrong `DOG_API_URL`) | `/dog` | `⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.`; other commands keep working |
| 12 | Random advice | `/advice` | `💡 ` and a piece of advice in English |
| 13 | Advice by word | `/advice love` (several times, > 2 s apart) | `💡 ` and advice containing "love"; not always the same one |
| 14 | No advice for the word | `/advice qwerty`, `/advice любовь` | `❌ Не нашёл советов по слову «qwerty».` + `Формат: /advice или /advice <слово на английском>` / `Например: /advice love` |
| 15 | Extra words | `/advice love please` | `🤔 Не понял запрос.` + format hint |
| 16 | Advice Slip unavailable (wrong `ADVICE_API_URL`) | `/advice` | `⚠️ Сервис советов сейчас недоступен, попробуй позже.`; other commands keep working |
| 17 | Existing commands | `/convert 100 USD EUR`, `/weather Минск` | The rate and the weather, as before |
| 18 | Health check | `curl https://<service>/health` | `200` and `{"status":"ok"}` |

The reply "⚠️ Не получилось отправить фото, попробуй ещё раз." (Telegram could not send the photo) is not reproducible by hand without changing the code; it is covered by the `/dog` spec and `docs/use-cases/uc-dog.puml`.

## Setup and running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the template [`.env.example`](.env.example) to `.env` in the project root and fill in the bot token, the webhook secret (1–256 chars: `A-Z a-z 0-9 _ -`) and the [WeatherAPI.com key](https://www.weatherapi.com/my/); `JOKE_API_URL`, `DOG_API_URL` and `ADVICE_API_URL` (service addresses) are already filled in. `.env` is in `.gitignore`; never commit it. `npm start` loads it. Write plain `KEY=value` lines: it is not JavaScript, so no `;` at the end (it would become part of the value).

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

   The log should show `setWebhook: { ok: true, result: true, ... }`. If a variable is missing, the bot stops right away with `Missing environment variables: …`. The default port is 3000; override it with the `PORT` environment variable, and change the port in the `tunnel` script in `package.json` to match.

5. Send `/start` to your bot. To check that the server is up without Telegram, open `/health`: it answers `200 {"status":"ok"}`.

   ```bash
   curl http://localhost:3000/health
   ```

## Project structure

The project deliberately uses a simplified three-layer architecture. Dependencies go one way only: `index.mjs` → `presentation` → `application` → `adapters`.

```
src/
  index.mjs                         entry point: HTTP server and webhook registration
  config.mjs                        `config` object: settings and secrets read from process.env (no secrets inside); validate() checks all are set at startup
  presentation/
    telegram-webhook.mjs            root Hono app, mounts the routers at /telegram and /health
    health-router.mjs               GET /health: {"status":"ok"} while the process is up (no secrets, no external calls)
    telegram-webhook-router.mjs     POST /telegram/webhook: secret check, command parsing, use case dispatch
    start-greeting-presenter.mjs    reply texts for /start
    convert-currency-presenter.mjs  reply texts for /convert (number formatting, format hint)
    weather-presenter.mjs           reply texts for /weather
    joke-command-presenter.mjs      reply texts for /joke
    dog-presenter.mjs               failure texts for /dog
    advice-presenter.mjs            reply texts for /advice
    default-reply-presenter.mjs     the list of commands
  application/
    start-greeting-use-case.mjs     /start: sends the greeting by name
    convert-currency-use-case.mjs   /convert: validation, rate, which reply to send
    weather-use-case.mjs            /weather: which reply to send
    joke-command-use-case.mjs       /joke: category check, which reply to send
    dog-use-case.mjs                /dog: gets a photo URL, sends the photo or a failure text
    advice-use-case.mjs             /advice: random or by word (random among found), which reply to send
    default-reply-use-case.mjs      everything else: sends the list of commands
  adapters/
    telegram-api-client.mjs         Telegram Bot API: sendMessage, sendPhoto, setWebhook
    frankfurter-api-client.mjs      Frankfurter: raw exchange rate between two currencies
    weather-api-client.mjs          WeatherAPI: raw weather data (lang=ru)
    joke-api-client.mjs             JokeAPI: raw safe joke object
    dog-api-client.mjs              Dog CEO: URL of a random dog photo
    advice-api-client.mjs           Advice Slip: raw random slip or slips found by word
docs/
  specs/                            requirements (in Russian)
  use-cases/                        user scenarios (PlantUML)
  c4/                               C4 diagrams (PlantUML)
.env.example                        secrets template (empty values)
.env                                secrets (not in git), loaded by npm start
.env.local                          PUBLIC_URL of the current tunnel (not in git), loaded after .env
AGENTS.md                           architecture rules for contributors and AI agents
```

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

C4 diagrams in [`docs/c4/`](docs/c4/):

- `01-context.puml`: the bot, its users and external systems
- `02-container.puml`: the bot backend in production (Render.com) and the external services it calls
- `03-component.puml`: overview of all objects by layer; repeated calls (sending replies, taking texts from presenters) are described in notes instead of drawn
- `03-component-<use case>.puml` (`convert-currency`, `weather`, `start-greeting`, `default-reply`, `joke`, `dog`, `advice`): the objects one use case touches, with all its calls
- `04-deployment-local.puml`: local development through a Cloudflare quick tunnel
- `04-deployment-production.puml`: production on Render.com (`render.yaml` Blueprint)

You can view them with, for example, the PlantUML extension for VS Code.
