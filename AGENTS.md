# AGENTS.md

Telegram bot (Node.js, ES modules `.mjs`, Hono). Source code lives in `src/`. Run from the project root with `npm start` (`node src/index.mjs`).

## Architecture: three layers, migrating step by step towards ports

The project currently uses a **simplified three-layer architecture**, moving in deliberate intermediate steps towards ports (see [Planned evolution](#planned-evolution) for the steps done and ahead).

```
src/index.mjs          → entry point: imports the presentation object and starts it
src/presentation/      → how the app is driven (timers, triggers, entry points) and presenters (reply strings)
src/application/       → the bot's logic (use cases)
src/adapters/          → communication with the outside world (Telegram, Frankfurter, WeatherAPI, JokeAPI, Dog CEO, Advice Slip)
```

Current objects:

| Layer | File | Object | Responsibility |
|---|---|---|---|
| Presentation | `src/presentation/telegram-webhook.mjs` | `telegramWebhook` | `app`: root Hono app, mounts `telegramWebhookRouter.routes` under `/telegram` and `healthRouter.routes` under `/health`; JSON 404 for other paths |
| Presentation | `src/presentation/health-router.mjs` | `healthRouter` | `routes` (Hono sub-app) for `GET /health`: `200 {"status":"ok"}` (405 for other methods); no secret, no use case, no external calls: only shows that the process is up. Render's `healthCheckPath` |
| Presentation | `src/presentation/telegram-webhook-router.mjs` | `telegramWebhookRouter` | `routes` (Hono sub-app) for `POST /telegram/webhook`: checks the secret header, ignores updates without a new `message`, parses the first word (case-insensitive, `@BotName` suffix and extra spaces allowed) and dispatches to a use case; turns command text into the use case's named input (`/convert` text → `{ amount, from, to }`, `/joke` text → `{ category }`, `/advice` text → `{ word }`, `{}` for extra words); always answers 200 to an authenticated request |
| Presentation | `src/presentation/start-greeting-presenter.mjs` | `startGreetingPresenter` | `greeting(firstName)`: with or without the name, examples of `/convert`, `/weather`, `/joke`, `/dog` and `/advice` |
| Presentation | `src/presentation/convert-currency-presenter.mjs` | `convertCurrencyPresenter` | `success(amount, rateData)` (≤ 4 decimals, thousands separators, rate and its date), `invalid()`, `unknownCurrency(from, to)`, `unavailable()` |
| Presentation | `src/presentation/weather-presenter.mjs` | `weatherPresenter` | `success(weatherData)` (3 lines in Russian), `missingCity()`, `cityNotFound(city)`, `unavailable()` |
| Presentation | `src/presentation/default-reply-presenter.mjs` | `defaultReplyPresenter` | `commandList()`: "Рад буду помочь, выбери команду" with `/convert`, `/weather`, `/joke`, `/dog` and `/advice` (no `/start`: a known spec error, see `docs/specs/02-weather.md`) |
| Presentation | `src/presentation/joke-command-presenter.mjs` | `jokeCommandPresenter` | `joke(joke)` (😄 + text, or setup, empty line, delivery; the joke as is, in English), `invalid()`, `noJokes(category)`, `unavailable()`; in Russian |
| Presentation | `src/presentation/dog-presenter.mjs` | `dogPresenter` | `unavailable()`, `sendFailed()`: failure texts only, the photo is sent without a caption |
| Presentation | `src/presentation/advice-presenter.mjs` | `advicePresenter` | `advice(text)` (💡 + the advice as is, in English), `invalid()`, `noAdvice(word)`, `unavailable()`; in Russian |
| Application | `src/application/start-greeting-use-case.mjs` | `startGreetingUseCase` | `/start`: takes the first name from the Telegram profile (may be missing), sends the greeting |
| Application | `src/application/convert-currency-use-case.mjs` | `convertCurrencyUseCase` | `/convert`: `execute(update, { amount, from, to })` with already parsed fields; validates them (business rules), gets the rate, `decideReply` picks success / invalid / unknown currency / unavailable |
| Application | `src/application/weather-use-case.mjs` | `weatherUseCase` | `/weather`: `execute(update, city)`, the whole text after the command is the city; `decideReply` picks weather / missing city / city not found / unavailable |
| Application | `src/application/joke-command-use-case.mjs` | `jokeCommandUseCase` | `/joke` (`docs/specs/03-joke.md`, `uc-joke.puml`): `execute(update, { category })`; no category string → invalid format, empty → Any, not Latin letters → no jokes without asking JokeAPI; `decideReply` picks joke / invalid / no jokes / unavailable |
| Application | `src/application/dog-use-case.mjs` | `dogUseCase` | `/dog` (`docs/specs/04-dog.md`, `uc-dog.puml`): `execute(update)`, words after the command ignored; gets a random photo URL (any failure: error, timeout, unexpected response → unavailable text), sends it with `sendPhoto` (any `sendPhoto` failure: Telegram rejected it, network error, timeout → send-failed text) |
| Application | `src/application/advice-use-case.mjs` | `adviceUseCase` | `/advice` (`docs/specs/05-advice.md`, `uc-advice.puml`): `execute(update, { word })`; no word string → invalid format, empty → a random slip, not Latin letters → no advice without asking Advice Slip; otherwise searches and `pickRandom` chooses one of the found slips; `decideReply` picks advice / invalid / no advice / unavailable |
| Application | `src/application/default-reply-use-case.mjs` | `defaultReplyUseCase` | Anything else (text, unknown command, sticker, photo): sends the command list |
| Adapters | `src/adapters/telegram-api-client.mjs` | `telegramApiClient` | `sendMessage(chatId, text)`, `sendPhoto(chatId, photoUrl)` (by URL, no caption; throws if Telegram answers `ok: false`, on a network error, a timeout and a non-JSON answer; the error never contains the token), `setWebhook(url)` via `fetch` |
| Adapters | `src/adapters/frankfurter-api-client.mjs` | `frankfurterApiClient` | `getRate(from, to)`: raw `GET /v2/rate/{from}/{to}` data `{ date, base, quote, rate }`, `null` if a currency is unknown (HTTP 422; no API key) |
| Adapters | `src/adapters/weather-api-client.mjs` | `weatherApiClient` | `getCurrentWeather(city)`: raw WeatherAPI `current.json` data with `lang=ru`, `null` if the city is not found (code 1006) |
| Adapters | `src/adapters/joke-api-client.mjs` | `jokeApiClient` | `getJoke(category)`: `GET {JOKE_API_URL}/joke/{category}?safe-mode`, raw single / twopart joke object, `null` for error code 106 (unknown category or no safe jokes); throws on other errors, non-JSON and responses without the expected fields (no API key) |
| Adapters | `src/adapters/dog-api-client.mjs` | `dogApiClient` | `getRandomImageUrl()`: `GET {DOG_API_URL}/breeds/image/random`, the raw `message` (photo URL) when `status` is `success`; throws on other responses, non-JSON and a `message` that is not an https URL (no API key) |
| Adapters | `src/adapters/advice-api-client.mjs` | `adviceApiClient` | `getRandomSlip()`: `GET {ADVICE_API_URL}/advice`, raw slip `{ id, advice }`; `search(word)`: `GET /advice/search/{word}` (URL-encoded), raw slips, `null` for `message.type` notice (nothing found). Parses the body as JSON whatever the Content-Type; throws on a non-2xx status, non-JSON, `message.type` warning / error and missing fields (no API key) |

Requirements are in `docs/specs/`, user scenarios in `docs/use-cases/`, architecture in `docs/c4/` (context; container in production on Render.com; component level: `03-component.puml`, an overview, plus one `03-component-<use case>.puml` per use case, including the presenters; deployment: `04-deployment-local.puml` for development, `04-deployment-production.puml` for Render.com). Environment variables are configuration, not drawn on the diagrams. All replies to users are in Russian (`/dog` replies with a photo, text only on failure); `/joke` and `/advice` send the joke or advice text itself as the service returns it, in English.

## Rules

1. **Dependencies go one way only:** `index.mjs` → `presentation` → `application` → `adapters`. A layer never imports from a layer above it (e.g. `adapters` must not import `application`). **Temporary exception:** a use case may import its own presenter (`...Presenter`) from `presentation/`, and nothing else from there. This dependency will be inverted via output ports later.
2. **Object literals, not classes.** Each module exports one object created immediately: `export const name = { ... }`. No `class`, no factories, no constructors. A library instance (e.g. `new Hono()`) may only be a property of such an object; helpers are methods, not loose functions.
3. **No Dependency Inversion / DI yet.** Modules import what they need directly by name. Ports, injected dependencies and a composition root are planned for a later step (see Planned evolution); don't introduce them before that step is decided.
4. **No separate entities, DTOs or mappers (for now).** Work with Telegram's raw `update` objects directly in the application layer.
5. **One object per file**, file named after the object in kebab-case: `telegramApiClient` → `telegram-api-client.mjs`.
   **Use cases and presenters come in pairs with the same base name**, taken from the use case in `docs/use-cases/` (`uc-convert-currency.puml`): `convertCurrencyUseCase` in `application/convert-currency-use-case.mjs` and `convertCurrencyPresenter` in `presentation/convert-currency-presenter.mjs`. Every use case has exactly one presenter, and a presenter serves only its own use case.
6. **Folder names are lowercase:** `presentation`, `application`, `adapters`.
7. **Keep it minimal.** Add a new object only when it clearly belongs to one layer and has a distinct responsibility; prefer extending an existing object over adding abstraction.

## Where new code goes

- New way of triggering the bot (webhook server, CLI command, cron) → `presentation/`
- New HTTP route outside `/telegram` → a `...Router` object with a Hono `routes` sub-app in `presentation/`, mounted in `telegramWebhook.app` (like `healthRouter`). `GET /health` stays a liveness check: no secrets, no use case, no calls to external services
- New command → a new `...UseCase` object (`...-use-case.mjs`, named after its use case in `docs/use-cases/`) in `application/` + its `...Presenter` (`...-presenter.mjs`, same base name) in `presentation/` + one dispatch line in `src/presentation/telegram-webhook-router.mjs` + the command in the greeting and default-reply texts (+ an adapter in `adapters/` if it needs an external service) + a `docs/c4/03-component-<use case>.puml` view and the overview update
- Parsing command text (splitting words, positions, decimal comma) is the presentation layer's job: a use case receives named values (e.g. `{ amount, from, to }`), not the raw argument string, and validates them by business rules
- Adapters return raw data from the external service and never build text for the user
- Reply texts live in presenters: pure methods, data in, string out (formatting, rounding, emoji, format hints); no decisions, no sending, no imports of adapters or use cases. The use case decides which reply to send and to whom, takes the text from its presenter and sends it via `telegramApiClient`
- Every `fetch` in an adapter has a timeout: a `timeoutMs` property on the adapter (5000 for third-party APIs, 10000 for Telegram) and `signal: AbortSignal.timeout(this.timeoutMs)`. A timeout throws `TimeoutError`, which the use cases handle like any other service failure
- Other new bot behavior (filtering, new reply conditions) → `application/`, as a new `...UseCase` object or a method of an existing one; a changed wording → the presenter
- New external service or new Telegram API method (database, file storage, another API) → `adapters/`
- Configuration and secrets: the values live in the git-ignored `.env` (template: `.env.example`) and `.env.local` in the project root, loaded by `npm start` (`--env-file-if-exists`). `src/config.mjs` exports one `config` object read from `process.env` (`telegramToken`, `telegramWebhookSecret`, `weatherApiKey`, `publicUrl`, `jokeApiUrl`, `dogApiUrl`, `adviceApiUrl`, `port`) and holds no secrets; nothing else reads `process.env` for these. `index.mjs` calls `config.validate()` before starting the server: it iterates over the value properties of `config` (methods are skipped) and, if any is missing or empty, prints their keys (never values) and exits with code 1. A new variable → one property in `config` (checked automatically), a commented line in `.env.example` and an `envVars` entry in `render.yaml` (the Render.com Blueprint; secrets with `sync: false`). `config.telegramToken` and `config.weatherApiKey` are used only inside `adapters/`; `config.telegramWebhookSecret` also by the webhook router; `config.publicUrl` and `config.port` (optional, `'3000'` by default, so `validate()` never reports it; Render sets `PORT` itself, so it is not in `render.yaml`) by `index.mjs`; `config.jokeApiUrl`, `config.dogApiUrl` and `config.adviceApiUrl` (not secrets) by `jokeApiClient`, `dogApiClient` and `adviceApiClient`. Never hard-code or log the secrets (the WeatherAPI request URL contains the key).

## Planned evolution

The target is Clean-Architecture-style dependency inversion: use cases depend on ports (interfaces), and everything external (Telegram, third-party APIs, presenters) becomes an adapter in an infrastructure layer. The project gets there **in deliberate intermediate steps**. Each step must leave the code working and consistent and update this file to describe the new state. Do not jump ahead (no ports, DI or composition root before that step is decided), and do not push back on the direction itself.

Done:

1. **Parsing in presentation.** The presentation layer parses command text; use cases receive named values (`/convert` → `{ amount, from, to }`).
2. **Presenters.** One presenter per use case in `src/presentation/` builds the reply strings. The use case keeps the business scenario (what to send, to whom, how many messages), calls its presenter directly for the text and sends it via `telegramApiClient`. This direct call is the temporary upward dependency of rule 1.

Next (order and details decided step by step; until a step is decided, the rules above apply as written):

3. **Output ports.** Invert the use case → presenter / `telegramApiClient` dependency: the use case calls an output port, and the presenter plus Telegram sending sit behind it. The temporary exception in rule 1 then goes away.
4. **Ports for external services.** Use cases depend on ports for rates, weather, jokes, dog photos and advice instead of importing `frankfurterApiClient`, `weatherApiClient`, `jokeApiClient`, `dogApiClient` and `adviceApiClient` by name; the API clients implement them.
5. **Infrastructure layer and composition root.** Adapters move into an infrastructure layer; one place (`index.mjs` or a composition root) wires use cases to their port implementations. Rules 2 and 3 are revised at this step.
6. **Own input model.** Use cases stop receiving Telegram's raw `update` (rule 4): the presentation layer passes only what the scenario needs (chat id, first name, parsed arguments).
