import cors from "cors";
import express, { type Express } from "express";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { getHealth } from "./controllers/health.controller.js";
import { generateOpenApiDocument } from "./docs/openapi.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.middleware.js";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: env.corsOrigins, exposedHeaders: ["Idempotent-Replayed"] }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", getHealth);

  const openApiDocument = generateOpenApiDocument();
  app.get("/api/docs/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
