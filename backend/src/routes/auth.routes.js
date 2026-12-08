import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getMe, login, logout, refresh, register } from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";

const router = Router();

/** Register an account. */
router.post("/register", registerValidator, validate, asyncHandler(register));
/** Authenticate an account. */
router.post("/login", loginValidator, validate, asyncHandler(login));
/** Rotate the refresh cookie and return a new access token. */
router.post("/refresh", asyncHandler(refresh));
/** Invalidate the current refresh session. */
router.post("/logout", asyncHandler(logout));
/** Return the authenticated user's profile. */
router.get("/me", requireAuth, asyncHandler(getMe));

export default router;
