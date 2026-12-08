import { AppError } from "../utils/AppError.js";

/** Convert application and database failures into the standard API error envelope. */
/**
 * @param {Error & { code?: number, keyPattern?: Record<string, number>, path?: string }} error
 * @param {import("express").Request} _req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} _next
 * @returns {import("express").Response}
 */
export function errorHandler(error, _req, res, _next) {
  let statusCode = 500;
  let message = "Internal server error";
  let errors = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error?.code === 11000) {
    statusCode = 409;
    message = "A user with this email already exists";
    errors = [{ field: Object.keys(error.keyPattern || {})[0] || "email", message }];
  } else if (error?.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier";
    errors = [{ field: error.path || "id", message }];
  } else if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  } else {
    console.error(error);
  }

  const body = { success: false, message, errors };
  if (process.env.NODE_ENV !== "production" && statusCode === 500) {
    body.stack = error?.stack;
  }
  return res.status(statusCode).json(body);
}
