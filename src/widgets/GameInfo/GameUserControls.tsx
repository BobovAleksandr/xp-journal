import { cookies } from "next/headers";
import GameControls from "../GameControls/GameControls";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import { getUserGameById } from "@/shared/api/toDb/getUserGameById";
import { TUserGameStatusKey } from "@/entities/game/model/constants";

type GameUserControlsProps = {
  id: number;
  isReleased: boolean;
};

// Данные пользователя (сессия и БД) читаются в запросе, поэтому живут под своим Suspense
// и не мешают остальной странице игры попадать в префетч
const GameUserControls = async ({ id, isReleased }: GameUserControlsProps) => {
  const currentCookies = (await cookies()).toString();
  const session = await getCurrentSession(currentCookies);
  const userId = session?.user.id;

  if (!userId) return null;

  const userGame = await getUserGameById(id);

  return (
    <GameControls
      isReleased={isReleased}
      rating={userGame?.rating || 0}
      platinum={userGame?.platinum ?? false}
      status={userGame?.status || ("notCompleted" satisfies TUserGameStatusKey)}
      inCollection={!!userGame}
      gameId={id}
    />
  );
};

export default GameUserControls;
