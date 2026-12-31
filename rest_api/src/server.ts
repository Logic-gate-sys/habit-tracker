import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import { env, isTest } from "../env.ts";
import { prisma } from "./config/prisma.ts";
import { authRouter } from "./routes/authRoutes.ts";
import { tagRouter } from "./routes/tagRoutes.ts";
import { habitRouter } from "./routes/habitRoutes.ts";
import { errorHandler, notFoundError } from "./middlewares/errorHandler.ts";
import { createRateLimiter } from "./middlewares/rateLimit.ts";

const app = express();
const allowedOrigins = new Set(
  env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean),
);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(morgan("combined", { skip: () => isTest() }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "habit-tracker-api",
  });
});

app.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    res.status(200).json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});

const authRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
app.use("/api/auth", authRateLimit, authRouter);
app.use("/api/tags", tagRouter);
app.use("/api/habits", habitRouter);

app.use(notFoundError);
app.use(errorHandler);

export { app };