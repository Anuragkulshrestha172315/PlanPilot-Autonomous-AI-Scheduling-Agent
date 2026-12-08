import { clearRefreshToken, createUser, findUserByEmail, findUserById, findUserByIdWithRefreshToken, updateRefreshToken } from "../DAO/user.dao.js";
import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/v1/auth",
};

function toPublicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function issueTokens(user) {
  return { accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) };
}

function setRefreshCookie(res, token) {
  res.cookie("refreshToken", token, refreshCookieOptions);
}

/** Register an account and issue a new access and refresh token pair. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {import("../utils/AppError.js").AppError} When input is invalid.
 */
export async function register(req, res) {
  const user = await createUser({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });
  const tokens = issueTokens(user);
  await updateRefreshToken(user._id, tokens.refreshToken);
  setRefreshCookie(res, tokens.refreshToken);
  return sendSuccess(res, 201, "Registration successful", {
    user: toPublicUser(user),
    accessToken: tokens.accessToken,
  });
}

/** Authenticate credentials without revealing which field was incorrect. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {import("../utils/AppError.js").AppError} When credentials are incorrect.
 */
export async function login(req, res) {
  const user = await findUserByEmail(req.body.email);
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError(401, "Invalid credentials");
  }
  const tokens = issueTokens(user);
  await updateRefreshToken(user._id, tokens.refreshToken);
  setRefreshCookie(res, tokens.refreshToken);
  return sendSuccess(res, 200, "Login successful", {
    user: toPublicUser(user),
    accessToken: tokens.accessToken,
  });
}

/** Validate and rotate a persisted refresh token from the httpOnly cookie. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {import("../utils/AppError.js").AppError} When the refresh token is missing or invalid.
 */
export async function refresh(req, res) {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError(401, "Refresh token required");

  const payload = verifyRefreshToken(token);
  if (typeof payload === "string" || !payload.id) {
    throw new AppError(401, "Invalid or expired token");
  }
  const user = await findUserByIdWithRefreshToken(payload.id);
  if (!user || user.refreshToken !== token) {
    throw new AppError(401, "Invalid or expired token");
  }

  const tokens = issueTokens(user);
  await updateRefreshToken(user._id, tokens.refreshToken);
  setRefreshCookie(res, tokens.refreshToken);
  return sendSuccess(res, 200, "Token refreshed", {
    user: toPublicUser(user),
    accessToken: tokens.accessToken,
  });
}

/** Invalidate the stored refresh token and clear its browser cookie. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 */
export async function logout(req, res) {
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      if (typeof payload !== "string" && payload.id) {
        await clearRefreshToken(payload.id);
      }
    } catch (error) {
      if (error?.name !== "JsonWebTokenError" && error?.name !== "TokenExpiredError") {
        throw error;
      }
    }
  }
  res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: undefined });
  return sendSuccess(res, 200, "Logout successful", {});
}

/** Return the authenticated user's public profile. */
/**
 * @param {import("express").Request & { user: import("../types/user.js").User }} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {import("../utils/AppError.js").AppError} When the account no longer exists.
 */
export async function getMe(req, res) {
  const user = await findUserById(req.user._id);
  if (!user) throw new AppError(404, "User not found");
  return sendSuccess(res, 200, "Profile retrieved", { user: toPublicUser(user) });
}
