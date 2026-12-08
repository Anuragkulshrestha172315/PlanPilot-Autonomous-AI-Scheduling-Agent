# Downbot API

See the root [README](../README.md) for local setup, environment variables, Vite proxy details, and request/response examples for all authentication endpoints.

The backend is an Express ES module application written in JavaScript. It uses MongoDB/Mongoose, bcrypt password hashing, short-lived JWT access tokens, and a rotating refresh token in an httpOnly cookie.

Run `npm install`, configure `.env` from `.env.example`, then use `npm run dev` for local development or `npm start` to start the API.
