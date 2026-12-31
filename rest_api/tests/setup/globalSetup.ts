import { prisma } from "../../src/config/prisma.ts";
import { env } from "../../env.ts";
import { execSync } from "node:child_process";

function assertDedicatedTestDatabase() {
  if (env.APP_STAGE !== "test") {
    throw new Error("Refusing to reset the database unless APP_STAGE=test.");
  }

  const databaseName = new URL(env.DATABASE_URL).pathname.slice(1);
  if (!databaseName.endsWith("_test")) {
    throw new Error("Refusing to reset a database whose name does not end in _test.");
  }
}

export async function setup() {
  assertDedicatedTestDatabase();
  execSync("npx prisma db push --force-reset --skip-generate", {
    stdio: "inherit",
    cwd: process.cwd(),
  });
}

export async function teardown() {
  await prisma.$disconnect();
}