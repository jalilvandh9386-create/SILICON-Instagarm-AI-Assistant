# Backend API Integration Contracts — Silicon AI Assistant

This frontend prepares a decoupled integration layer inside `src/services/` and `src/config/env.ts`.
When `VITE_API_BASE_URL` is configured, services route to real HTTP endpoints. Bot profile writes require a Bearer token accepted by the bot, normally the runtime-only `ADMIN_TOKEN`. The live preview is a non-persisting, rate-limited endpoint and does not require `ADMIN_TOKEN`. Never put `ADMIN_TOKEN` or `OPENAI_API_KEY` in a `VITE_*` variable or browser bundle.

## Environment Variables
- `VITE_API_BASE_URL`: Base URL of backend API (e.g., `https://api.silicon-assistant.ir`)
- `VITE_USE_MOCK_API`: Set to `"false"` when pointing to production/staging API
- `VITE_USE_BOT_CONFIG_API`: Set to `"true"` to load/save personality and business data in the connected bot while leaving demo login and other mock services enabled

For an immediate live preview, open the Personality page; no admin token is required. `POST /api/assistant/preview` sends the current unsaved personality/business draft to the bot, which also retrieves relevant products from the project's SQLite catalog. Preview requests are capped at 20 per minute and 60 per process-day, with at most two concurrent generations and 350 output tokens. The preview does not save settings. Saving profiles to the bot remains protected and requires an authenticated admin session. Use HTTPS.

Business products use `{ id, name, price, summary }`. `price` is a text value so the business can preserve its currency and formatting (for example, `1,950,000 toman`); CSV import accepts `name,price,summary` columns. AI replies treat a non-empty `price` field as authoritative. Products and personality are stored per Instagram page project; incoming DMs use the project attached to the page that received them.

## Endpoints Expected by Frontend

### 1. Authentication (`/api/auth/*`, `/api/account/*`)
- `POST /api/auth/otp/request` -> `{ phoneNumber }` returns `OtpRequestResult`
- `POST /api/auth/otp/verify` -> `{ phoneNumber, code }` returns `AuthSession` (`{ token, user }`)
- `PATCH /api/account/profile` -> `{ fullName, roleTitle }` returns `UserAccount`
- `POST /api/auth/logout` -> invalidates token

### 2. Instagram & Meta OAuth (`/api/instagram/*`)
- `GET /api/pages` -> returns safe page metadata (`pageId`, `instagramAccountId`, `projectId`, `projectName`), never page access tokens
- `GET /api/instagram/connection` -> returns `InstagramConnectionState`
- `POST /api/instagram/connect-request` -> `{ username }` sets backend state to `pending` and initiates Meta OAuth handshake
- `POST /api/instagram/disconnect` -> revokes Meta connection and disables active bot

### 3. Assistant Personality & Runtime Settings (`/api/assistant/*`)
- `GET /api/assistant/personality` -> returns `AssistantPersonality`
- `PUT /api/assistant/personality` -> saves `AssistantPersonality`
- Add `?projectId=<id>` to target the selected connected page's project; the dashboard's page selector uses this for multiple pages
- `GET /api/assistant/settings` -> returns `AssistantRuntimeSettings`
- `PUT /api/assistant/settings` -> updates `AssistantRuntimeSettings`

### 4. Business Knowledge (`/api/business/*`)
- `GET /api/business/profile` -> returns `BusinessProfile`
- `PUT /api/business/profile` -> updates `BusinessProfile`
- Add `?projectId=<id>` to load or save products and business information for the selected connected page

### 5. Live AI Preview
- `POST /api/assistant/preview[?projectId=<id>]` accepts `{ personality, business, question, history? }` and returns `{ reply }` from the same OpenAI prompt path used for Instagram DMs. `history` is limited to eight alternating user/assistant messages, each at most 2,000 characters. The endpoint is intentionally accessible without admin authentication for dashboard testing; strict request validation, request/concurrency quotas and a short output-token cap limit abuse. Draft settings and preview history are not persisted.
