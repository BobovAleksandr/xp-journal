-- Оповещение о релизе: игра из «Хочу пройти», добавленная до выхода, ждёт показа окна.

-- AlterTable
ALTER TABLE "UserGame" ADD COLUMN "releaseNoticePending" BOOLEAN NOT NULL DEFAULT false;
