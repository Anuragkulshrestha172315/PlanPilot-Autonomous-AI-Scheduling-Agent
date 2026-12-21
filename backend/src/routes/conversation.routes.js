import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  deleteConversation,
  getallConversations,
  getMessagesByConversationIdByUser,
  handleMessage,
  updateConversationTitle,
} from "../controller/conversation.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  conversationTitleValidator,
  conversationValidator,
} from "../validators/conversation.validator.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  conversationValidator,
  validate,
  asyncHandler(handleMessage),
);
router.get("/", requireAuth, asyncHandler(getallConversations));
router.get(
  "/messages/:conversationId",
  requireAuth,
  asyncHandler(getMessagesByConversationIdByUser),
);
router.delete("/:conversationId", requireAuth, asyncHandler(deleteConversation));
router.patch(
  "/:conversationId",
  requireAuth,
  conversationTitleValidator,
  validate,
  asyncHandler(updateConversationTitle),
);

export default router;