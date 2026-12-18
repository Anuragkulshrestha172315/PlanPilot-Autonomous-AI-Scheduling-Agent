import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { handleMessage } from "../controller/conversation.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { conversationValidator } from "../validators/conversation.validator.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  conversationValidator,
  validate,
  asyncHandler(handleMessage),
);
router.get("/", requireAuth, getallConversations);
export default router;

router.get("/messages/:conversationId", requireAuth, getMessagesByConversationIdByUser);