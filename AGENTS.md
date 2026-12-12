# AGENTS.md

Telegram bot (Node.js, ES modules `.mjs`, Hono). Source code lives in `src/`. Run from the project root with `npm start` (`node src/index.mjs`).

## Architecture: minimal three-layer

This project deliberately uses a **simplified three-layer architecture**, not Clean Architecture. Earlier, fuller versions (entities, ports, mappers, controllers, dependency injection) were tried and intentionally removed. Do not reintroduce them.

```
src/index.mjs          → entry point: imports the presentation object and starts it
src/presentation/      → how the app is driven (timers, triggers, entry points)
src/application/       → the bot's logic (use cases)
src/adapters/          → communication with the outside world (Telegram, WeatherAPI, Frankfurter, JokeAPI)
```

Current objects:

| Layer | File | Object | Responsibility |
|---|---|---|---|
| Presentation | `src/presentation/telegram-webhook.mjs` | `telegramWebhook` | `app`: root Hono app, mounts `telegramWebhookRouter.routes` under `/telegram` |
| Presentation | `src/presentation/telegram-webhook-router.mjs` | `telegramWebhookRouter` | `routes` (Hono sub-app) for `POST /telegram/webhook`: checks the secret header, parses the command and dispatches to a use case |
| Application | `src/application/start-command-use-case.mjs` | `startCommandUseCase` | `/start`: greeting and list of commands |
| Application | `src/application/weather-command-use-case.mjs` | `weatherCommandUseCase` | `/weather <city>`: builds the reply text from WeatherAPI data |
| Application | `src/application/convert-command-use-case.mjs` | `convertCommandUseCase` | `/convert <amount> <currency>`: validates input, builds the reply text with the amount in USD |
| Application | `src/application/joke-command-use-case.mjs` | `jokeCommandUseCase` | `/joke <category>`: checks the category (none → Any), filters out offensive flags, builds the joke text |
| Application | `src/application/echo-messages-use-case.mjs` | `echoMessagesUseCase` | Any other text: echoes it back after a delay |
| Adapters | `src/adapters/telegram-api-client.mjs` | `telegramApiClient` | `sendMessage(chatId, text)`, `setWebhook(url)`, `getUpdates(offset)` via `fetch` |
| Adapters | `src/adapters/weather-api-client.mjs` | `weatherApiClient` | `getCurrentWeather(city)`: raw WeatherAPI `current.json` data, `null` if the city is unknown |
| Adapters | `src/adapters/frankfurter-api-client.mjs` | `frankfurterApiClient` | `convert(amount, from, to)`: raw Frankfurter `latest` data, `null` if a currency is unknown (no API key) |
| Adapters | `src/adapters/joke-api-client.mjs` | `jokeApiClient` | `getJoke(category, blacklistFlags)`: raw JokeAPI joke object, `null` if no joke matches (no API key) |

## Rules

1. **Dependencies go one way only:** `index.mjs` → `presentation` → `application` → `adapters`. A layer never imports from a layer above it (e.g. `adapters` must not import `application`).
2. **Object literals, not classes.** Each module exports one object created immediately: `export const name = { ... }`. No `class`, no factories, no constructors. A library instance (e.g. `new Hono()`) may only be a property of such an object; helpers are methods, not loose functions.
3. **No Dependency Inversion / DI.** Modules import what they need directly by name. No interfaces, ports, injected dependencies or composition root.
4. **No separate entities, DTOs or mappers.** Work with Telegram's raw `update` objects directly in the application layer.
5. **One object per file**, file named after the object in kebab-case: `telegramApiClient` → `telegram-api-client.mjs`.
6. **Folder names are lowercase:** `presentation`, `application`, `adapters`.
7. **Keep it minimal.** Add a new object only when it clearly belongs to one layer and has a distinct responsibility; prefer extending an existing object over adding abstraction.

## Where new code goes

- New way of triggering the bot (webhook server, CLI command, cron) → `presentation/`
- New command → a new `...CommandUseCase` object (`...-command-use-case.mjs`) in `application/` + one dispatch line in `src/presentation/telegram-webhook-router.mjs` (+ an adapter in `adapters/` if it needs an external service)
- Adapters return raw data from the external service and never build text for the user; reply texts live in `application/`
- Every `fetch` in an adapter has a timeout: a `timeoutMs` property on the adapter (5000 for third-party APIs, 10000 for Telegram) and `signal: AbortSignal.timeout(this.timeoutMs)`. A timeout throws `TimeoutError`, which the use cases handle like any other service failure
- Other new bot behavior (different replies, filtering) → `application/`, as a new `...UseCase` object or a method of an existing one
- New external service or new Telegram API method (database, file storage, another API) → `adapters/`
- Secrets: `TELEGRAM_TOKEN` and `WEATHER_API_KEY` are imported from `../../token.mjs` (the git-ignored `token.mjs` in the project root, outside `src/`) only inside `adapters/`; `TELEGRAM_WEBHOOK_SECRET` is also used by the webhook router. Never hard-code or log them (the WeatherAPI request URL contains the key).
