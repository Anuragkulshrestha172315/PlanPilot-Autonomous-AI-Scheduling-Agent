# Downbot

Downbot is an authentication foundation for an AI chat application. It includes account registration, sign-in, session refresh, sign-out, and a protected profile endpoint, along with initial Mongoose schemas for conversations and messages. Chat endpoints, UI, and AI-provider integrations are not yet implemented.

## Requirements

- Node.js 20+
- MongoDB (local or hosted)

## Run locally

1. Configure the backend environment:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Set `MONGO_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET` in `backend/.env`. Use separate random secrets of at least 32 characters.

2. Start the API:

   ```powershell
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:5000`.

3. In a second terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal. Vite proxies `/api` requests to the backend; the server does not enable CORS.

## Authentication API

All endpoints are prefixed with `/api/v1/auth`. Success responses use `{ "success": true, "message": "...", "data": {} }`. Errors use `{ "success": false, "message": "...", "errors": [] }`. The refresh token is sent only as an httpOnly cookie; the access token is returned in `data`.

### Register — `POST /register`

Request:

```json
{ "name": "Alex Morgan", "email": "alex@example.com", "password": "securepass1" }
```

Success (`201`):

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "USER_ID", "name": "Alex Morgan", "email": "alex@example.com" },
    "accessToken": "ACCESS_TOKEN"
  }
}
```

### Login — `POST /login`

Request:

```json
{ "email": "alex@example.com", "password": "securepass1" }
```

Success (`200`) returns the same `data` shape as registration, with `"message": "Login successful"`. Invalid credentials always return `401` with `"message": "Invalid credentials"`.

### Refresh — `POST /refresh`

Send the httpOnly `refreshToken` cookie. No request body is required.

Success (`200`) rotates the cookie and returns:

```json
{
  "success": true,
  "message": "Token refreshed",
  "data": {
    "user": { "id": "USER_ID", "name": "Alex Morgan", "email": "alex@example.com" },
    "accessToken": "NEW_ACCESS_TOKEN"
  }
}
```

### Logout — `POST /logout`

Send the refresh cookie to invalidate the session. Success (`200`):

```json
{ "success": true, "message": "Logout successful", "data": {} }
```

### Current profile — `GET /me`

Send `Authorization: Bearer ACCESS_TOKEN`. Success (`200`):

```json
{
  "success": true,
  "message": "Profile retrieved",
  "data": { "user": { "id": "USER_ID", "name": "Alex Morgan", "email": "alex@example.com" } }
}
```
