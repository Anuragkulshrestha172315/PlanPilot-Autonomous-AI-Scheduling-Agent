import { body } from "express-validator";

/** Validate registration name, email, and password fields. */
/**
 * @returns {import("express-validator").ValidationChain[]}
 */
export const registerValidator = [
  body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be 2 to 50 characters"),
  body("email").isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage("Password must contain a letter and a number"),
];

/** Validate login email and non-empty password fields. */
/**
 * @returns {import("express-validator").ValidationChain[]}
 */
export const loginValidator = [
  body("email").isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];
