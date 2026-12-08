import { findUserById } from "../DAO/user.dao.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/** Authenticate a request using a bearer access token. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} _res
 * @param {import("express").NextFunction} next
 * @returns {Promise<void>}
 */
export async function requireAuth(req, _res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  try {
    const payload = verifyAccessToken(authorization.slice(7));
    if (typeof payload === "string" || !payload.id) {
      return next(new AppError(401, "Invalid or expired access token"));
    }
    const user = await findUserById(payload.id);
    if (!user) return next(new AppError(401, "Invalid or expired access token"));
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
