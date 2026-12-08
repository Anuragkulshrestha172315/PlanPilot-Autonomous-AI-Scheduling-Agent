import mongoose from "mongoose";
import { config } from "./env.js";

/** Connect to the configured MongoDB database. */
/**
 * @returns {Promise<void>}
 * @throws {Error} When MongoDB cannot be reached.
 */
export async function connectDB() {
  await mongoose.connect(config.mongoUri);
  console.log("Connected to MongoDB");
}
