DO $$ BEGIN
  CREATE TYPE "FREQUENCY" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "BADGE" AS ENUM ('JEDI', 'MASTERY', 'COLONEL', 'JUNIOR', 'AMATEUR');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "password" TEXT NOT NULL,
  "user_name" TEXT NOT NULL,
  "f_name" TEXT,
  "m_name" TEXT,
  "l_name" TEXT,
  "time_zone" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "Tag" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "color" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "Habit" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "tag_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "frequency" "FREQUENCY" NOT NULL,
  "target_value" DOUBLE PRECISION NOT NULL,
  "unit" TEXT NOT NULL,
  "sleep" BOOLEAN NOT NULL DEFAULT false,
  "res_counter" INTEGER NOT NULL DEFAULT 0,
  "goal_reached" BOOLEAN NOT NULL DEFAULT false,
  "archived" BOOLEAN NOT NULL DEFAULT false,
  "badge" "BADGE",
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Habit_pkey" PRIMARY KEY ("id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "Logs" (
  "id" TEXT NOT NULL,
  "habit_id" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "note" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3),
  CONSTRAINT "Logs_pkey" PRIMARY KEY ("id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "Tag_user_id_created_at_idx" ON "Tag"("user_id", "created_at");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "Tag_user_id_name_key" ON "Tag"("user_id", "name");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "Habit_user_id_created_at_idx" ON "Habit"("user_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "Habit_tag_id_idx" ON "Habit"("tag_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "Habit_user_id_archived_idx" ON "Habit"("user_id", "archived");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "Logs_habit_id_created_at_idx" ON "Logs"("habit_id", "created_at");
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "Tag" ADD CONSTRAINT "Tag_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "Habit" ADD CONSTRAINT "Habit_tag_id_fkey"
    FOREIGN KEY ("tag_id") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "Habit" ADD CONSTRAINT "Habit_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "Logs" ADD CONSTRAINT "Logs_habit_id_fkey"
    FOREIGN KEY ("habit_id") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
