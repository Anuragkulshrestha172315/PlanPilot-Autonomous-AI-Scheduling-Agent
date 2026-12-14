# Downbot — Codebase Guide

This file is the central orientation guide for working on Downbot. The source files remain the source of truth; use this guide to understand how the existing code is organized and how its pieces work together.

## 1. Product and current scope

Downbot is intended to become an AI chat application for providers such as Gemini, ChatGPT, and Claude. The current application implements authentication and includes initial Mongoose schemas for conversations and messages. It does not yet contain chat endpoints or UI, AI-provider integrations, OAuth, password reset, email verification, or account settings.

The current user journey is:

1. A visitor registers or signs in.
2. The browser receives a short-lived access token in the API response and a refresh token in an httpOnly cookie.
3. On reload, the frontend exchanges the cookie for a rotated token pair and fetches the user's profile.
4. An authenticated user sees a simple account-ready screen and can sign out.

## 2. Technology and architectural rules

### Backend

- Node.js 20+, JavaScript ES modules, Express 4.
- MongoDB through Mongoose.
- Password hashing with bcryptjs (10 rounds).
- JWT access and refresh tokens using separate secrets.
- `express-validator` for input validation, `cookie-parser` for refresh cookies, and Morgan for request logs.
- No CORS middleware. In local development, the Vite server proxies `/api` to Express.
- Keep the application flow **routes → controller → DAO → model**:
  - Routes declare endpoints and attach validators/middleware/handlers.
  - Controllers own request handling, authentication decisions, token issuance, and success responses.
  - The DAO is the only layer other than the model that should access/import the user model.
  - `services/` is reserved for external integrations; it is currently empty except for `.gitkeep`.

### Frontend

- React 18, Vite, Tailwind CSS 4.
- Redux Toolkit and React Redux for session state.
- Axios for API calls; React Router for the login and registration routes.
- The Auth feature has four layers: **API, State, Hooks, UI**. Keep feature-specific code in `frontend/src/features/auth/`.
- The access token is kept in Redux memory, not persisted in local storage. The refresh cookie restores a session after a reload.

## 3. Repository map

```text
Downbot/
├── CLAUDE.md
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── env.js
│       ├── types/
│       │   ├── api.js
│       │   └── user.js
│       ├── models/
│       │   ├── user.model.js
│       │   ├── conversation.model.js
│       │   └── message.model.js
│       ├── DAO/user.dao.js
│       ├── controller/auth.controller.js
│       ├── routes/
│       │   ├── index.routes.js
│       │   └── auth.routes.js
│       ├── validators/auth.validator.js
│       ├── middleware/
│       │   ├── auth.middleware.js
│       │   ├── error.middleware.js
│       │   ├── notFound.middleware.js
│       │   └── validate.middleware.js
│       ├── utils/
│       │   ├── AppError.js
│       │   ├── apiResponse.js
│       │   ├── asyncHandler.js
│       │   └── jwt.js
│       └── services/.gitkeep
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── store.js
        ├── styles.css
        └── features/auth/
            ├── api/authApi.js
            ├── hooks/useAuth.js
            ├── state/authSlice.js
            └── ui/
                ├── components/
                │   ├── AuthField.jsx
                │   ├── AuthLayout.jsx
                │   ├── BrandMark.jsx
                │   └── SubmitButton.jsx
                └── pages/
                    ├── LoginPage.jsx
                    ├── RegisterPage.jsx
                    └── SessionPage.jsx
```

### Important file responsibilities

| File | Responsibility |
| --- | --- |
| `backend/src/config/env.js` | Loads and validates required environment variables; exports a frozen config object. |
| `backend/src/config/db.js` | Connects Mongoose to the configured MongoDB URI. |
| `backend/src/server.js` | Connects to MongoDB before starting the HTTP listener. |
| `backend/src/app.js` | Configures Express middleware and mounts API, not-found, and error handlers in order. |
| `backend/src/models/user.model.js` | User schema, password hashing hook, and password comparison method. |
| `backend/src/models/conversation.model.js` | Conversation schema linked to its owner; Mongoose timestamps map to `createdAt` and `lastUpdate`. |
| `backend/src/models/message.model.js` | Message schema with role validation and a reference to its conversation. |
| `backend/src/DAO/user.dao.js` | The only data-access functions used by auth controllers. |
| `backend/src/controller/auth.controller.js` | Registration, login, refresh, logout, and profile handlers. |
| `backend/src/validators/auth.validator.js` | Registration and login validation chains. |
| `backend/src/middleware/auth.middleware.js` | Validates bearer access tokens and attaches the database user to `req.user`. |
| `backend/src/middleware/validate.middleware.js` | Converts validation failures into a 422 `AppError`. |
| `backend/src/middleware/error.middleware.js` | Central failure response mapping and unknown-error logging. |
| `backend/src/utils/jwt.js` | Access/refresh token signing and verification. |
| `frontend/src/main.jsx` | React root, Redux provider, and browser router setup. |
| `frontend/src/App.jsx` | Restores the session on load and selects the auth or signed-in screen. |
| `frontend/src/store.js` | Configures the Redux store and registers the auth reducer. |
| `frontend/src/features/auth/api/authApi.js` | Axios client and auth endpoint calls. |
| `frontend/src/features/auth/state/authSlice.js` | Redux session state and reducers. |
| `frontend/src/features/auth/hooks/useAuth.js` | UI-facing login, registration, logout, and session restoration actions. |
| `frontend/src/features/auth/ui/` | Auth pages and reusable presentation components. |
| `frontend/vite.config.js` | Vite/React/Tailwind plugins and the local `/api` proxy. |

`backend/src/types/*.js` contains JSDoc typedefs for editor guidance; the backend itself is JavaScript, not TypeScript.

## 4. Backend request lifecycle

`server.js` connects to MongoDB and then listens on `PORT` (default `5000`). `app.js` installs middleware in this order:

1. `express.json()`
2. `express.urlencoded({ extended: true })`
3. `cookieParser()`
4. Morgan (`dev` outside production, `combined` in production)
5. Routes under `/api/v1`
6. Not-found handler
7. Central error handler

The API router mounts auth routes at `/api/v1/auth`. Async controller rejections are forwarded by `asyncHandler`; the error middleware is the only place that writes failure envelopes.

### Auth endpoints

All paths below are relative to `/api/v1/auth`.

| Method | Path | Input / authentication | Behavior |
| --- | --- | --- | --- |
| `POST` | `/register` | JSON `{ name, email, password }` | Validates and creates a user, issues tokens, saves the refresh token, sets its cookie. Returns `201`. |
| `POST` | `/login` | JSON `{ email, password }` | Checks credentials and issues tokens. Wrong email and wrong password both return `401 Invalid credentials`. |
| `POST` | `/refresh` | Refresh cookie | Verifies the cookie and exact match with the stored token, rotates tokens, resets cookie. |
| `POST` | `/logout` | Refresh cookie if present | Clears the stored refresh token when verifiable and clears the browser cookie. |
| `GET` | `/me` | `Authorization: Bearer <access-token>` | Returns the authenticated user's public profile. |

### Response envelope

Success responses always have `success`, `message`, and `data`:

```json
{ "success": true, "message": "Login successful", "data": { "user": {}, "accessToken": "..." } }
```

Failures always have `success`, `message`, and `errors` (an empty array if there are no field-specific errors). Validation errors use `{ "field", "message" }` entries. Development 500 responses may additionally include a stack; production responses do not.

Error mapping in `error.middleware.js`:

- `AppError`: uses its status, message, and errors.
- Mongo duplicate key: `409`, with a field error.
- Mongoose `CastError`: `400`, with a field error.
- JWT errors: `401`.
- Unknown errors: logged server-side and returned as generic `500 Internal server error`.
- Unknown routes: `404 Route not found`.

## 5. Data and authentication behavior

### User model

The Mongoose `User` document contains:

- `name`: required, trimmed, 2–50 characters.
- `email`: required, trimmed, lowercase, unique and indexed.
- `password`: required, stored as a bcrypt hash, excluded from normal queries.
- `refreshToken`: current refresh JWT or `null`, excluded from normal queries.
- Mongoose `createdAt` and `updatedAt` timestamps.

The schema's `pre("save")` hook hashes modified passwords with bcryptjs using 10 rounds. `comparePassword()` compares a candidate password against the stored hash. The controller maps database users to `{ id, name, email }` before returning them; never return the password or refresh token.

The DAO exports `createUser`, `findUserByEmail`, `findUserById`, `findUserByIdWithRefreshToken`, `updateRefreshToken`, and `clearRefreshToken`. The email lookup explicitly selects the password for credential comparison; the refresh lookup explicitly selects the stored refresh token.

### Conversation and message models

`ConversationModel` stores a required User reference and title, a nullable `lastMessage` date, and Mongoose-managed `createdAt` and `lastUpdate` dates. `MessageModel` stores a required role (`user`, `assistant`, or `tool`), content, a required Conversation reference, and a `createdAt` date. These schemas do not yet have DAO functions or API endpoints.

### Tokens and cookie

- Access JWT: `id` and `email` claims; signed with `ACCESS_TOKEN_SECRET`; expires after 15 minutes.
- Refresh JWT: `id`, `email`, and a unique `jti`; signed with `REFRESH_TOKEN_SECRET`; expires after 7 days.
- The refresh token is also stored on the user. Refresh succeeds only when the incoming cookie exactly equals that stored token.
- Refresh cookie name is `refreshToken`; options are `httpOnly`, `sameSite: "strict"`, `secure` only in production, seven-day `maxAge`, and `path: "/api/v1/auth"`.
- The browser receives the access token in response data. The refresh token must never be returned in JSON.
- Logout clears the cookie using the same path and invalidates the stored refresh token when it can verify the token.

### Validation

Registration requires a trimmed 2–50 character name, valid normalized email, and password of at least 8 characters containing a letter and a number. Login requires a valid email and non-empty password. Login failures intentionally do not disclose whether the email or password was incorrect.

## 6. Frontend behavior and state

### Auth feature layers

- **API — `authApi.js`:** Axios uses `baseURL: "/api/v1"` and `withCredentials: true`. It exposes register, login, refresh, current-profile, logout, and API error-message functions. Concurrent startup refresh attempts are deduplicated.
- **State — `authSlice.js`:** Redux stores `user`, `accessToken`, `status`, and `error`. Status values include `checking`, `authenticated`, and `unauthenticated`.
- **Hooks — `useAuth.js`:** Connects UI to Redux and API functions; exposes `login`, `register`, `logout`, and `restoreSession`.
- **UI — `ui/`:** `LoginPage` and `RegisterPage` render forms; `AuthLayout` provides the shared layout; `SessionPage` is the current signed-in placeholder; smaller components provide branding, fields, and submit button.

### App startup

`App.jsx` calls `restoreSession()` on mount. This posts to `/auth/refresh` using the browser cookie, then calls `/auth/me` with the returned access token. A 401 means there is no valid saved session and takes the visitor to login; other failures are surfaced through auth state. The signed-in page currently says the account is ready; it is not a chat interface.

### UI style

Tailwind CSS 4 is loaded from `styles.css`. The interface uses a warm off-white canvas, solid deep-green brand panel, white card, restrained green accents, rounded controls, and generous spacing. Keep the auth UI simple and responsive; do not imply chat/provider features exist until implemented.

## 7. Configuration and local development

Required backend environment:

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | Required |
| `ACCESS_TOKEN_SECRET` | Access JWT signing key (minimum 32 characters) | Required |
| `REFRESH_TOKEN_SECRET` | Refresh JWT signing key (minimum 32 characters; use a different key) | Required |
| `PORT` | Express listening port | `5000` |
| `NODE_ENV` | Environment mode and cookie/logging behavior | `development` |

Start the backend from PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
# Set real MongoDB URI and separate random JWT secrets in .env.
npm install
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:5000`. The frontend API client uses the same-origin proxy, so the backend does not configure CORS. For a production deployment, configure an equivalent same-origin reverse proxy or deliberately design a cross-origin cookie policy before changing this setup.

Available package scripts:

- Backend: `npm run dev`, `npm start`.
- Frontend: `npm run dev`, `npm run build`, `npm run preview`.

## 8. Working agreements for future changes

1. Keep the current authentication and initial conversation/message model scope unless a feature request explicitly adds chat APIs or AI integrations.
2. Preserve backend separation: routes → controller → DAO → model. Do not query Mongoose from controllers or routes.
3. Use `sendSuccess()` for success responses and `AppError` plus centralized error middleware for failures.
4. Keep API response envelope shapes consistent. Never expose password hashes, refresh tokens, or signing secrets.
5. Keep frontend auth calls in the Auth API layer, Redux updates in the State layer, orchestration in Hooks, and rendering in UI.
6. Keep frontend requests on `/api/v1`; preserve the Vite proxy for local development instead of adding CORS.
7. Backend relative ESM imports include `.js`. Preserve explicit extensions when adding backend modules.
8. Add automated tests alongside new behavior. There is currently no configured backend test script; the frontend package exposes a production build command.
9. Keep `.env` files and secrets out of source control. `.gitignore` already excludes `backend/.env` and `frontend/.env`.

## 9. Current limitations

- The signed-in page is a placeholder for future authenticated product screens.
- No chat endpoints or UI, provider selection, model API calls, OAuth, email flows, password reset, or deployment configuration is implemented. Conversation/message schemas exist but are not yet used by application flows.
- Refresh tokens are stored as the current JWT value on the user record. Changing this storage design requires coordinating rotation, logout, and replay checks.
- There is no automated test suite configured yet; do not describe the project as having one until it is added.
