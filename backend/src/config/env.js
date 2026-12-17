import "dotenv/config";

/**
 * Read a required environment value.
 * @param {string} name
 * @returns {string}
 * @throws {Error} When the variable is missing.
 */
const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const mongoUri = required("MONGO_URI");
const accessTokenSecret = required("ACCESS_TOKEN_SECRET");
const refreshTokenSecret = required("REFRESH_TOKEN_SECRET");
const GROQ_API_KEY = required("GROQ_API_KEY");


if (accessTokenSecret.length < 32 || refreshTokenSecret.length < 32) {
  throw new Error("JWT secrets must be at least 32 characters long");
}

export const config = Object.freeze({
  mongoUri,
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  accessTokenSecret,
  refreshTokenSecret,
  GROQ_API_KEY
});
