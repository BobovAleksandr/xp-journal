'use server';

import { prisma } from '@/shared/lib/prisma';
import { requireUserId } from '@/features/Auth/getUserId';
import { TGameUser } from '@/entities/game/model/types';
import { TUserGameStatusKey } from '@/entities/game/model/constants';

export default async function getUserGames(
  statuses: TUserGameStatusKey[]
): Promise<TGameUser[]> {
  try {
    const userId = await requireUserId();

    return await prisma.userGame.findMany({
      where: {
        userId,
        status: {
          in: statuses,
        },
      },
    });
  } catch (error) {
    throw new Error(`Не удалось загрузить игры пользователя: ${(error as Error).message}`);
  }
}
