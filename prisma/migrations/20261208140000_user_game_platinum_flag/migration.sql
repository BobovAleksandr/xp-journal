-- Платина — отметка на пройденной игре, а не отдельный статус.

-- AlterTable
ALTER TABLE "UserGame" ADD COLUMN "platinum" BOOLEAN NOT NULL DEFAULT false;

-- Старые записи со статусом platinum -> пройдена + флаг
UPDATE "UserGame" SET "platinum" = true, "status" = 'completed' WHERE "status" = 'platinum';

-- Убираем значение platinum из enum (в PostgreSQL значение напрямую не удалить)
ALTER TYPE "UserGameStatus" RENAME TO "UserGameStatus_old";
CREATE TYPE "UserGameStatus" AS ENUM ('notCompleted', 'inProgress', 'completed', 'toPlay');
ALTER TABLE "UserGame" ALTER COLUMN "status" TYPE "UserGameStatus" USING ("status"::text::"UserGameStatus");
DROP TYPE "UserGameStatus_old";
