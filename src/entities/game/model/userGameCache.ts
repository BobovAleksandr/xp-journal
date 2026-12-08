import type { TUserGameStatusKey } from "./filterOptions";

// Состояние игры пользователя, известное клиенту до ответа сервера.
// loggedIn: false — гость, показывать управление не нужно.
export type TUserGameState =
  | { loggedIn: false }
  | {
      loggedIn: true;
      inCollection: boolean;
      status: TUserGameStatusKey;
      rating: number;
      platinum: boolean;
    };

// Живёт в памяти вкладки: данные пользователя зависят от куки, поэтому в префетч (статический shell)
// они попасть не могут. Вместо этого прогреваем их на клиенте заранее: из списка игр, по наведению
// на карточку и из уже открытых страниц игры.
const cache = new Map<number, TUserGameState>();
const inFlight = new Set<number>();

export const getCachedUserGame = (gameId: number) => cache.get(gameId);

export const setCachedUserGame = (gameId: number, state: TUserGameState) => {
  cache.set(gameId, state);
};

// Запрашивает состояние игры, если его ещё нет в кэше
export const warmUserGame = async (
  gameId: number,
  load: (gameId: number) => Promise<TUserGameState>
) => {
  if (cache.has(gameId) || inFlight.has(gameId)) return;
  inFlight.add(gameId);
  try {
    cache.set(gameId, await load(gameId));
  } catch {
    // не получилось — страница игры просто покажет скелетон и загрузит данные сама
  } finally {
    inFlight.delete(gameId);
  }
};
