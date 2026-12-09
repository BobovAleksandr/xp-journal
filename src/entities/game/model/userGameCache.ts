import { useSyncExternalStore } from "react";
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
      note?: string;
      // День прохождения YYYY-MM-DD; пусто — не указан
      completedAt?: string;
    };

// Живёт в памяти вкладки: данные пользователя зависят от куки, поэтому в префетч (статический shell)
// они попасть не могут. Вместо этого прогреваем их на клиенте заранее: из списка игр, по наведению
// на карточку и из уже открытых страниц игры.
const cache = new Map<number, TUserGameState>();
const inFlight = new Set<number>();

export const getCachedUserGame = (gameId: number) => cache.get(gameId);

// Подписчики на изменения кэша: значки на карточках обновляются, когда статус игры меняется
const listeners = new Set<() => void>();

export const setCachedUserGame = (gameId: number, state: TUserGameState) => {
  cache.set(gameId, state);
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// Состояние игры из кэша; undefined — ещё не загружено
export const useCachedUserGame = (gameId?: number) =>
  useSyncExternalStore(
    subscribe,
    () => (gameId === undefined ? undefined : cache.get(gameId)),
    () => undefined
  );

// Запрашивает состояние игры, если его ещё нет в кэше
export const warmUserGame = async (
  gameId: number,
  load: (gameId: number) => Promise<TUserGameState>
) => {
  if (cache.has(gameId) || inFlight.has(gameId)) return;
  inFlight.add(gameId);
  try {
    setCachedUserGame(gameId, await load(gameId));
  } catch {
    // не получилось — страница игры просто покажет скелетон и загрузит данные сама
  } finally {
    inFlight.delete(gameId);
  }
};

// Карточек в списке десятки: запросы за состоянием склеиваем в один пакет
const BATCH_DELAY_MS = 30;
const BATCH_SIZE = 100;

let pending = new Set<number>();
let batchTimer: ReturnType<typeof setTimeout> | undefined;
// Гость: значки показывать нечего, дальше не спрашиваем (после входа страница перезагружается)
let isGuest = false;

export const queueUserGameLoad = (
  gameId: number,
  loadMany: (gameIds: number[]) => Promise<Record<number, TUserGameState>>
) => {
  if (isGuest || cache.has(gameId) || inFlight.has(gameId) || pending.has(gameId)) return;

  pending.add(gameId);
  batchTimer ??= setTimeout(() => {
    const ids = [...pending];
    pending = new Set();
    batchTimer = undefined;
    ids.forEach((id) => inFlight.add(id));

    for (let i = 0; i < ids.length; i += BATCH_SIZE) {
      const chunk = ids.slice(i, i + BATCH_SIZE);
      loadMany(chunk)
        .then((states) => {
          chunk.forEach((id) => {
            const state = states[id];
            if (!state) return;
            if (!state.loggedIn) isGuest = true;
            setCachedUserGame(id, state);
          });
        })
        .catch(() => {
          // значок просто не появится
        })
        .finally(() => chunk.forEach((id) => inFlight.delete(id)));
    }
  }, BATCH_DELAY_MS);
};
