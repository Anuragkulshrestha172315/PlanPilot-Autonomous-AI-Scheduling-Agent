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

/** Validate a conversation title update. */
export const conversationTitleValidator = [
  body("title")
    .isString()
    .withMessage("Title must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .bail()
    .isLength({ max: 60 })
    .withMessage("Title must be 60 characters or fewer"),
];
