import cors from "cors";
import express from "express";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { connectMongo } from "./db/mongoose.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { configRouter } from "./routes/config.routes.js";
import { devRouter } from "./routes/dev.routes.js";
import { evalsRouter } from "./routes/evals.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { leadsRouter } from "./routes/leads.routes.js";

import { logger } from "./utils/logger.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
  }),
);
app.use(express.json());
app.use(requestIdMiddleware);
app.use(
  pinoHttp({
    logger,
    customProps: (req) => ({ requestId: req.requestId }),
  }),
);

app.use("/api/health", healthRouter);
app.use("/api/config", configRouter);
app.use("/api/leads", leadsRouter);
app.use("/api/evals", evalsRouter);
app.use("/api/dev", devRouter);

app.use(notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  await connectMongo();
  app.listen(env.PORT, () => {
    logger.info(`API is running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  logger.error({ err: error }, "Unable to start API");
  process.exit(1);
});
