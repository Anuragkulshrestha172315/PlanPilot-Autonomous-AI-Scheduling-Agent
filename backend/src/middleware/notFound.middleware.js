import { AppError } from "../utils/AppError.js";

/** Forward unmatched API routes to the centralized error handler. */
/**
 * @param {import("express").Request} _req
 * @param {import("express").Response} _res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
export function notFound(_req, _res, next) {
  next(new AppError(404, "Route not found"));
}
