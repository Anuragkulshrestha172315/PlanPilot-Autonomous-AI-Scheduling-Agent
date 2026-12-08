import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

/** Sign a short-lived access token for a user. */
/**
 * @param {import("../types/user.js").User} user
 * @returns {string}
 */
export function signAccessToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, config.accessTokenSecret, {
    expiresIn: "15m",
  });
}

/** Sign a seven-day refresh token for a user. */
/**
 * @param {import("../types/user.js").User} user
 * @returns {string}
 */
export function signRefreshToken(user) {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, jti: randomUUID() },
    config.refreshTokenSecret,
    { expiresIn: "7d" },
  );
}

/** Verify and decode a refresh token. */
/**
 * @param {string} token
 * @returns {import("jsonwebtoken").JwtPayload | string}
 * @throws {import("jsonwebtoken").JsonWebTokenError}
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshTokenSecret);
}

/** Verify and decode an access token. */
/**
 * @param {string} token
 * @returns {import("jsonwebtoken").JwtPayload | string}
 * @throws {import("jsonwebtoken").JsonWebTokenError}
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, config.accessTokenSecret);
}
