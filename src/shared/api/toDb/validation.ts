import { UserGameStatus } from "@prisma/client";
import { MAXIMUM_GAME_RATING } from "@/entities/game/model/constants";

export function parseGameId(gameId: string): number {
  const id = Number(gameId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Некорректный id игры");
  }
  return id;
}

export function parseRating(rating: number): number {
  if (!Number.isInteger(rating) || rating < 0 || rating > MAXIMUM_GAME_RATING) {
    throw new Error("Некорректная оценка");
  }
  return rating;
}

export function parseStatus(status: string): UserGameStatus {
  if (!(Object.values(UserGameStatus) as string[]).includes(status)) {
    throw new Error("Некорректный статус");
  }
  return status as UserGameStatus;
}
