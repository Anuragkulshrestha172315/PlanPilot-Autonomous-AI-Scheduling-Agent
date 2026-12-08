import app from "./app.js";
import { config } from "./config/env.js";
import { connectDB } from "./config/db.js";

try {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`Downbot API listening on port ${config.port}`);
  });
} catch (error) {
  console.error("Failed to start Downbot API:", error);
  process.exitCode = 1;
}
