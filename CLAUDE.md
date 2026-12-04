# CLAUDE.md

Telegram echo bot (Node.js, ES modules `.mjs`, no dependencies). Run from this folder with `node index.mjs`.

## Architecture: minimal three-layer

This project deliberately uses a **simplified three-layer architecture**, not Clean Architecture. Earlier, fuller versions (entities, ports, mappers, controllers, dependency injection) were tried and intentionally removed. Do not reintroduce them.

```
index.mjs              → entry point: imports the presentation object and starts it
presentation/          → how the app is driven (timers, triggers, entry points)
application/           → the bot's logic (use cases)
adapters/              → communication with the outside world (Telegram, WeatherAPI, Frankfurter)
```

Current objects:

| Layer | File | Object | Responsibility |
|---|---|---|---|
| Presentation | `presentation/telegramWebhook.mjs` | `app` | Hono app: mounts the Telegram router under `/telegram` |
| Presentation | `presentation/telegramWebhookRouter.mjs` | `telegramWebhookRouter` | `POST /telegram/webhook`: checks the secret header, parses the command and dispatches to a use case |
| Application | `application/startCommandUseCase.mjs` | `startCommandUseCase` | `/start`: greeting and list of commands |
| Application | `application/weatherCommandUseCase.mjs` | `weatherCommandUseCase` | `/weather <city>`: builds the reply text from WeatherAPI data |
| Application | `application/convertCommandUseCase.mjs` | `convertCommandUseCase` | `/convert <amount> <currency>`: validates input, builds the reply text with the amount in USD |
| Application | `application/echoMessagesUseCase.mjs` | `echoMessagesUseCase` | Any other text: echoes it back after a delay |
| Adapters | `adapters/telegramApiClient.mjs` | `telegramApiClient` | `sendMessage(chatId, text)`, `setWebhook(url)`, `getUpdates(offset)` via `fetch` |
| Adapters | `adapters/weatherApiClient.mjs` | `weatherApiClient` | `getCurrentWeather(city)`: raw WeatherAPI `current.json` data, `null` if the city is unknown |
| Adapters | `adapters/frankfurterApiClient.mjs` | `frankfurterApiClient` | `convert(amount, from, to)`: raw Frankfurter `latest` data, `null` if a currency is unknown (no API key) |

## Rules

1. **Dependencies go one way only:** `index.mjs` → `presentation` → `application` → `adapters`. A layer never imports from a layer above it (e.g. `adapters` must not import `application`).
2. **Object literals, not classes.** Each module exports one object created immediately: `export const name = { ... }`. No `class`, no factories, no constructors.
3. **No Dependency Inversion / DI.** Modules import what they need directly by name. No interfaces, ports, injected dependencies or composition root.
4. **No separate entities, DTOs or mappers.** Work with Telegram's raw `update` objects directly in the application layer.
5. **One object per file**, file named after the object (`camelCase.mjs`).
6. **Folder names are lowercase:** `presentation`, `application`, `adapters`.
7. **Keep it minimal.** Add a new object only when it clearly belongs to one layer and has a distinct responsibility; prefer extending an existing object over adding abstraction.

## Where new code goes

- New way of triggering the bot (webhook server, CLI command, cron) → `presentation/`
- New command → a new `...CommandUseCase` object in `application/` + one dispatch line in `presentation/telegramWebhookRouter.mjs` (+ an adapter in `adapters/` if it needs an external service)
- Adapters return raw data from the external service and never build text for the user; reply texts live in `application/`
- Other new bot behavior (different replies, filtering) → `application/`, as a new `...UseCase` object or a method of an existing one
- New external service or new Telegram API method (database, file storage, another API) → `adapters/`
- Secrets: `TELEGRAM_TOKEN` and `WEATHER_API_KEY` are imported from `../token.mjs` (the git-ignored `token.mjs` in the project root) only inside `adapters/`; `TELEGRAM_WEBHOOK_SECRET` is also used by the webhook router. Never hard-code or log them (the WeatherAPI request URL contains the key).
