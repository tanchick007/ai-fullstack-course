# CLAUDE.md

Telegram echo bot (Node.js, ES modules `.mjs`, no dependencies). Run from this folder with `node index.mjs`.

## Architecture: minimal three-layer

This project deliberately uses a **simplified three-layer architecture**, not Clean Architecture. Earlier, fuller versions (entities, ports, mappers, controllers, dependency injection) were tried and intentionally removed. Do not reintroduce them.

```
index.mjs              → entry point: imports the presentation object and starts it
presentation/          → how the app is driven (timers, triggers, entry points)
application/           → the bot's logic (use cases)
adapters/              → communication with the outside world (Telegram HTTP API)
```

Current objects:

| Layer | File | Object | Responsibility |
|---|---|---|---|
| Presentation | `presentation/pollingRunner.mjs` | `pollingRunner` | Calls the use case every 5 s |
| Presentation | `presentation/telegramWebhook.mjs` | `telegramWebhook` | Hono sub-app for `POST /telegram/webhook` (checks the secret header) + `register()` via `setWebhook` |
| Application | `application/echoMessagesUseCase.mjs` | `echoMessagesUseCase` | Reads updates, logs, tracks `offset`, echoes text messages |
| Adapters | `adapters/telegramApiClient.mjs` | `telegramApiClient` | `getUpdates(offset)`, `sendMessage(chatId, text)`, `setWebhook(url, secretToken)` via `fetch` |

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
- New bot behavior (commands, different replies, filtering) → `application/` as a new `...UseCase` object or a method of an existing one
- New external service or new Telegram API method (database, file storage, another API) → `adapters/`
- Secrets: the Telegram token is imported from `../../token.mjs` (outside this folder) only inside `adapters/`. Never hard-code or log it.
