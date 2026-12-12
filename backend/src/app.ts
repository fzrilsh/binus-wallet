import cors from "cors";
import express, { type Express } from "express";
import { env } from "./config/env.js";
import { getHealth } from "./controllers/health.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.middleware.js";
import adminRouter from "./routes/admin.js";
import authRouter from "./routes/auth.js";
import meRouter from "./routes/user.js";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: env.corsOrigins, exposedHeaders: ["Idempotent-Replayed"] }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", getHealth);
  app.use("/api/auth", authRouter);
  app.use("/api/me", meRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
