# Backend API Integration Contracts — Silicon AI Assistant

This frontend prepares a decoupled integration layer inside `src/services/` and `src/config/env.ts`.
When `VITE_API_BASE_URL` is configured, all services route to real HTTP endpoints with Bearer JWT authorization.

## Environment Variables
- `VITE_API_BASE_URL`: Base URL of backend API (e.g., `https://api.silicon-assistant.ir`)
- `VITE_USE_MOCK_API`: Set to `"false"` when pointing to production/staging API

## Endpoints Expected by Frontend

### 1. Authentication (`/api/auth/*`, `/api/account/*`)
- `POST /api/auth/otp/request` -> `{ phoneNumber }` returns `OtpRequestResult`
- `POST /api/auth/otp/verify` -> `{ phoneNumber, code }` returns `AuthSession` (`{ token, user }`)
- `PATCH /api/account/profile` -> `{ fullName, roleTitle }` returns `UserAccount`
- `POST /api/auth/logout` -> invalidates token

### 2. Instagram & Meta OAuth (`/api/instagram/*`)
- `GET /api/instagram/connection` -> returns `InstagramConnectionState`
- `POST /api/instagram/connect-request` -> `{ username }` sets backend state to `pending` and initiates Meta OAuth handshake
- `POST /api/instagram/disconnect` -> revokes Meta connection and disables active bot

### 3. Assistant Personality & Runtime Settings (`/api/assistant/*`)
- `GET /api/assistant/personality` -> returns `AssistantPersonality`
- `PUT /api/assistant/personality` -> saves `AssistantPersonality`
- `GET /api/assistant/settings` -> returns `AssistantRuntimeSettings`
- `PUT /api/assistant/settings` -> updates `AssistantRuntimeSettings`

### 4. Business Knowledge (`/api/business/*`)
- `GET /api/business/profile` -> returns `BusinessProfile`
- `PUT /api/business/profile` -> updates `BusinessProfile`
