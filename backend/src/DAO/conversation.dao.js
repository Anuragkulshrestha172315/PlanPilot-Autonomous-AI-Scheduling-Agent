import { ConversationModel } from "../models/conversation.model.js";

/** Create a conversation for a user. */
/**
 * @param {string | import("mongoose").Types.ObjectId} userId
 * @param {string} title
 * @returns {Promise<import("mongoose").Document>}
 */
export async function createConversation(userId, title) {
  return ConversationModel.create({ user: userId, title });
}

/** List a user's conversations, most recently active first. */
/**
 * @param {string | import("mongoose").Types.ObjectId} userId
 * @returns {Promise<import("mongoose").Document[]>}
 */
export async function findConversationsByUserId(userId) {
  return ConversationModel.find({ user: userId }).sort({ lastMessage: -1 });
}

/** Find a conversation only if it belongs to the given user. */
/**
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @param {string | import("mongoose").Types.ObjectId} userId
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function findConversationByIdForUser(conversationId, userId) {
  return ConversationModel.findOne({ _id: conversationId, user: userId });
}

/** Update a conversation only if it belongs to the given user. */
/**
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @param {string | import("mongoose").Types.ObjectId} userId
 * @param {{ title?: string, lastMessage?: Date | null }} updates
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function updateConversationForUser(conversationId, userId, updates) {
  const fields = {};
  if (updates.title !== undefined) fields.title = updates.title;
  if (updates.lastMessage !== undefined) fields.lastMessage = updates.lastMessage;

  return ConversationModel.findOneAndUpdate(
    { _id: conversationId, user: userId },
    { $set: fields },
    { new: true, runValidators: true },
  );
}

/** Delete a conversation only if it belongs to the given user. */
/**
 * @param {string | import("mongoose").Types.ObjectId} conversationId
 * @param {string | import("mongoose").Types.ObjectId} userId
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function deleteConversationForUser(conversationId, userId) {
  return ConversationModel.findOneAndDelete({ _id: conversationId, user: userId });
}


export async function getallConversations(userId) {
  return ConversationModel.find({ user: userId });
}
