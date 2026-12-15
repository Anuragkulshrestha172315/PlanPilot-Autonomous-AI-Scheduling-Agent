import { body } from "express-validator";

/** Validate message content and an optional conversation ID. */
export const conversationValidator = [
  body("content")
    .isString()
    .withMessage("Content must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Content is required"),
  body("conversation")
    .optional()
    .isMongoId()
    .withMessage("Conversation must be a valid MongoDB ObjectId"),
];
