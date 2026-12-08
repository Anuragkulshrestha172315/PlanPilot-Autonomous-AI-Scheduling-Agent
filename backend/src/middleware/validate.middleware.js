import { validationResult } from "express-validator";
import { AppError } from "../utils/AppError.js";

/** Reject requests that fail the active express-validator chains. */
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} _res
 * @param {import("express").NextFunction} next
 * @returns {void}
 * @throws {import("../utils/AppError.js").AppError} When validation fails.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const fieldErrors = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));
  return next(new AppError(422, "Validation failed", fieldErrors));
}
