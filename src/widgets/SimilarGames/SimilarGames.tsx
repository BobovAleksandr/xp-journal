import { cookies } from "next/headers";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import getUserGames from "@/shared/api/toDb/getUserGames";
import { dismissGame, getDismissedGameIds } from "@/shared/api/toDb/dismissedGames";
import getSimilarGames from "@/shared/api/toIgdb/getSimilarGames";
import { STATUS_KEYS } from "@/entities/game/model/constants";
import PageSection from "@/shared/components/PageSection/PageSection";
import GamesRail from "@/widgets/GamesRail/GamesRail";

// Оценка, начиная с которой игра считается любимой
const FAVORITE_MIN_RATING = 8;
const FAVORITES_LIMIT = 50;
// Если игр с высокой оценкой нет, берём столько лучших из оценённых
const FALLBACK_FAVORITES = 5;
const SHOWN_LIMIT = 20;

// Игры, похожие на любимые игры пользователя (оценка 8+). Только для авторизованных
const SimilarGames = async () => {
  const session = await getCurrentSession((await cookies()).toString());
  if (!session?.user.id) return null;

  const userGames = await getUserGames(STATUS_KEYS);
  const ownIds = new Set(userGames.map((game) => game.id));

  // Ключ кэша зависит от набора любимых игр, поэтому сортируем id
  const byRating = [...userGames].sort((a, b) => b.rating - a.rating);
  const favorites = byRating.filter((game) => game.rating >= FAVORITE_MIN_RATING);
  const favoriteIds = (favorites.length > 0
    ? favorites.slice(0, FAVORITES_LIMIT)
    : byRating.filter((game) => game.rating > 0).slice(0, FALLBACK_FAVORITES)
  )
    .map((game) => game.id)
    .sort((a, b) => a - b);

  if (favoriteIds.length === 0) return null;

  const dismissedIds = new Set(await getDismissedGameIds());

  const similar = (await getSimilarGames(favoriteIds))
    .filter((game) => !ownIds.has(game.id) && !dismissedIds.has(game.id))
    .slice(0, SHOWN_LIMIT);

  if (similar.length === 0) return null;

  return (
    <PageSection heading="Похоже на ваши любимые">
      <GamesRail
        label="Игры, похожие на ваши любимые"
        games={similar}
        onDismiss={dismissGame}
      />
    </PageSection>
  );
};

export default SimilarGames;
