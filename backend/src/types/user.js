/**
 * @typedef {{ _id: import("mongoose").Types.ObjectId, name: string, email: string, password: string, refreshToken: string | null }} User
 * @typedef {{ name: string, email: string, password: string }} RegisterInput
 * @typedef {{ email: string, password: string }} LoginInput
 * @typedef {{ id: string, name: string, email: string }} PublicUser
 * @typedef {{ accessToken: string, refreshToken: string }} TokenPair
 */

export {};
