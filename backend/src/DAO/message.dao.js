import { MessageModel } from "../models/message.model.js";

/** Create a message in a conversation. */
/**
 * @param {{
 *   conversation: string | import("mongoose").Types.ObjectId,
 *   role: "user" | "assistant" | "tool",
 *   content: string
 * }} input
 * @returns {Promise<import("mongoose").Document>}
 */
export async function createMessage(input) {
  return MessageModel.create(input);
}

/** List a conversation's messages in chronological order. */
/**
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @returns {Promise<import("mongoose").Document[]>}
 */
export async function findMessagesByConversationId(conversationId) {
  return MessageModel.find({ conversation: conversationId }).sort({ createdAt: 1, _id: 1 });
}

/** Delete every message belonging to a conversation. */
/**
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @returns {Promise<import("mongoose").mongodb.DeleteResult>}
 */
export async function deleteMessagesByConversationId(conversationId) {
  return MessageModel.deleteMany({ conversation: conversationId });
}

/** Find a message only if it belongs to the given conversation. */
/**
 * @param {string | import("mongoose").Types.ObjectId} messageId
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function findMessageByIdForConversation(messageId, conversationId) {
  return MessageModel.findOne({ _id: messageId, conversation: conversationId });
}
