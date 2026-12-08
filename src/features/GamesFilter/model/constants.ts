import type { TGameType } from "@/entities/game/model/filterOptions";
import { TGamesFilter } from "./types";

const DEFAULT_TYPES: TGameType[] = ["0"]

export const INITIAL_FILTER_STATE: TGamesFilter = {
  name: "",
  gameStatus: [],
  gameType: [],
  genres: [],
  platforms: [],
  releaseFrom: "",
  releaseTo: "",
  ratingFrom: "",
  ratingTo: ""
}

export const DEFAULT_FILTER_STATE: TGamesFilter = {
  ...INITIAL_FILTER_STATE,
  gameType: [...DEFAULT_TYPES]
}

// Страницы со списками игр, которые умеет фильтровать панель фильтров
const FILTERABLE_PATH_RE = /^\/(games|series\/[^/]+)\/?$/;

export const isFilterablePath = (pathname: string) => FILTERABLE_PATH_RE.test(pathname);

// Ключи, которые не запоминаем в cookie между страницами
export const NON_PERSISTENT_KEYS = ["name"] as const;