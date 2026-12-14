# Downbot API

See the root [README](../README.md) for local setup, environment variables, Vite proxy details, and request/response examples for all authentication endpoints.

The backend is an Express ES module application written in JavaScript. It uses MongoDB/Mongoose, including User, Conversation, and Message models, bcrypt password hashing, short-lived JWT access tokens, and a rotating refresh token in an httpOnly cookie. Conversation and message models are data schemas only; chat endpoints are not implemented yet.

Run `npm install`, configure `.env` from `.env.example`, then use `npm run dev` for local development or `npm start` to start the API.
