# Telegram bot

A Telegram bot on Node.js and [Hono](https://hono.dev). It receives messages over a webhook, answers commands and echoes plain text back.

> **Project direction:** this bot is the starting point for a Telegram interface to a CRM system. The current commands (weather, currency conversion, jokes, echo) exercise the architecture; CRM features will be added on top of it in the same `presentation` → `application` → `adapters` structure.

## Commands

| Command | What it does | External service |
|---|---|---|
| `/start` | Greeting and the list of commands | — |
| `/weather <city>` | Current weather in a city: temperature, "feels like", humidity, wind | [WeatherAPI.com](https://www.weatherapi.com) (API key required) |
| `/convert <amount> <currency>` | Converts the amount from the given currency to US dollars at the ECB rate | [Frankfurter](https://frankfurter.dev) (no key) |
| `/joke [category]` | A random joke from a category: `Any`, `Misc`, `Programming`, `Dark`, `Pun`, `Spooky`, `Christmas`. No category means `Any`. Jokes flagged nsfw, religious, political, racist, sexist or explicit are filtered out | [JokeAPI](https://v2.jokeapi.dev) (no key) |
| any other text | The bot repeats it after 2 seconds: `🐒 Haha, I repeat after you: …` | — |

Examples: `/weather London`, `/convert 100 EUR`, `/convert 10,5 gbp`, `/joke programming`.

Commands accept the bot-name suffix (`/joke@MyBot pun`). Commands, currency codes and categories are case-insensitive. The bot replies in English.

## Screenshots

### `/start`

![/start: greeting and the list of commands](docs/screenshots/start.png)

### `/weather <city>`

![/weather London: current weather in London](docs/screenshots/weather.png)

### `/convert <amount> <currency>`

![/convert 100 EUR: 100 euros in US dollars](docs/screenshots/convert.png)

### `/joke [category]`

![/joke programming: a random programming joke](docs/screenshots/joke.png)

### Echo

![Plain text echoed back by the bot](docs/screenshots/echo.png)

## Setup and running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `token.mjs` in the project root (it is in `.gitignore`; never commit it):

   ```js
   export const TELEGRAM_TOKEN = '123456:ABC...';            // token from @BotFather
   export const TELEGRAM_WEBHOOK_SECRET = 'any-random-string'; // 1–256 chars: A-Z a-z 0-9 _ -
   export const WEATHER_API_KEY = '...';                      // WeatherAPI.com key
   ```

3. Start the tunnel and copy the address it prints, like `https://<random-name>.trycloudflare.com`:

   ```bash
   npm run tunnel
   ```

4. Put that address into `WEBHOOK_URL` in `src/index.mjs`. A quick-tunnel address changes every time `cloudflared` restarts, so repeat this step after each restart.

5. In another terminal, start the bot:

   ```bash
   npm start
   ```

   The log should show `setWebhook: { ok: true, result: true, ... }`. The default port is 3000; override it with the `PORT` environment variable, and change the port in the `tunnel` script in `package.json` to match.

6. Send `/start` to your bot.

## Project structure

The project deliberately uses a simplified three-layer architecture. Dependencies go one way only: `index.mjs` → `presentation` → `application` → `adapters`.

```
src/
  index.mjs                         entry point: HTTP server and webhook registration
  presentation/
    telegram-webhook.mjs            root Hono app, mounts the router at /telegram
    telegram-webhook-router.mjs     POST /telegram/webhook: secret check, command parsing, use case dispatch
  application/
    start-command-use-case.mjs      /start
    weather-command-use-case.mjs    /weather: input checks and reply text
    convert-command-use-case.mjs    /convert: input checks and reply text
    joke-command-use-case.mjs       /joke: category check, content filter, reply text
    echo-messages-use-case.mjs      everything else: delayed echo
  adapters/
    telegram-api-client.mjs         Telegram Bot API: sendMessage, setWebhook
    weather-api-client.mjs          WeatherAPI: raw weather data
    frankfurter-api-client.mjs      Frankfurter: raw exchange-rate data
    joke-api-client.mjs             JokeAPI: raw joke object
docs/
  c4/                               C4 diagrams (PlantUML)
  screenshots/                      screenshots for this README
token.mjs                           secrets (not in git)
AGENTS.md                           architecture rules for contributors and AI agents
```

Rules the code follows:

- Each module exports one object literal (`export const name = { ... }`): no classes, no dependency injection. The file is named after the object in kebab-case (`telegramApiClient` → `telegram-api-client.mjs`).
- Adapters only call external APIs and return raw data. They report an unknown city, an unknown currency or no matching joke as `null`, and throw on any other error. Only `application/` builds text for the user.
- Secrets are imported from `token.mjs` only in `adapters/` (plus the webhook secret in the router). The WeatherAPI request URL contains the key, so it is never logged.

### Adding a new command

1. If it needs an external service, add an adapter `src/adapters/<service>-api-client.mjs` that returns raw data.
2. Add a use case `src/application/<name>-command-use-case.mjs` with `execute(update, args)`: check the input, call the adapter, build the reply text, call `telegramApiClient.sendMessage`.
3. Add one line to `dispatch` in `src/presentation/telegram-webhook-router.mjs`.
4. Add a line describing the command to the list in `src/application/start-command-use-case.mjs`.

See [AGENTS.md](AGENTS.md) for details.

## Documentation

C4 diagrams in [`docs/c4/`](docs/c4/):

- `01-context.puml`: the bot, its users and external systems
- `02-container.puml`: the bot backend and the external services it calls
- `03-component.puml`: objects by layer and how they connect
- `04-deployment.puml`: local run through a Cloudflare quick tunnel

You can view them with, for example, the PlantUML extension for VS Code.
