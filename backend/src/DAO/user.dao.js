import { UserModel } from "../models/user.model.js";

/** Create and persist a user. */
/**
 * @param {{ name: string, email: string, password: string }} input
 * @returns {Promise<import("mongoose").Document>}
 */
export async function createUser(input) {
  return UserModel.create(input);
}

/** Find a user by normalized email. */
/**
 * @param {string} email
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function findUserByEmail(email) {
  return UserModel.findOne({ email }).select("+password");
}

/** Find a user by database identifier. */
/**
 * @param {string | import("mongoose").Types.ObjectId} id
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function findUserById(id) {
  return UserModel.findById(id);
}

/** Find a user and include its persisted refresh token. */
/**
 * @param {string | import("mongoose").Types.ObjectId} id
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function findUserByIdWithRefreshToken(id) {
  return UserModel.findById(id).select("+refreshToken");
}

/** Persist the current refresh token for a user. */
/**
 * @param {string | import("mongoose").Types.ObjectId} id
 * @param {string} refreshToken
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function updateRefreshToken(id, refreshToken) {
  return UserModel.findByIdAndUpdate(id, { refreshToken }, { new: true });
}

/** Invalidate a user's persisted refresh token. */
/**
 * @param {string | import("mongoose").Types.ObjectId} id
 * @returns {Promise<import("mongoose").Document | null>}
 */
export async function clearRefreshToken(id) {
  return UserModel.findByIdAndUpdate(id, { refreshToken: null }, { new: true });
}
