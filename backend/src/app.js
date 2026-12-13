import cookieParser from "cookie-parser";
import express from "express";
import morgan from "morgan";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { config } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import routes from "./routes/index.routes.js";

const app = express();
const frontendDist = fileURLToPath(new URL("../../frontend/dist", import.meta.url));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(config.nodeEnv === "development" ? "dev" : "combined"));
app.use("/api/v1", routes);

if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (request, response, next) => {
    if (request.path.startsWith("/api/")) {
      return next();
    }
    response.sendFile(`${frontendDist}/index.html`);
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
