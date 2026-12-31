import { env as loadEnv } from "custom-env";
import { z } from "zod";

const detectedStage = process.env.NODE_ENV === "test"
  ? "test"
  : process.env.NODE_ENV === "production"
    ? "production"
    : "dev";
process.env.APP_STAGE ??= detectedStage;

if (process.env.APP_STAGE === "dev") loadEnv();
if (process.env.APP_STAGE === "test") loadEnv("test");

const envSchema = z.object({
  APP_STAGE: z.enum(["production", "dev", "test"]).default("dev"),
  NODE_ENV: z.enum(["production", "development", "test"]).default("development"),
  HOST: z.string().default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1).refine(
    (value) => value.startsWith("postgresql://") || value.startsWith("postgres://"),
    "DATABASE_URL must be a PostgreSQL connection URL",
  ),
  DATABASE_POOL_MAX: z.coerce.number().int().positive().max(100).default(10),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must contain at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env: Env = parsed.data;
export const isProd = () => env.APP_STAGE === "production";
export const isDev = () => env.APP_STAGE === "dev";
export const isTest = () => env.APP_STAGE === "test";
export default env;