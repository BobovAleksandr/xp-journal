import type { TGameType } from "@/entities/game/model/filterOptions";
import { TGamesFilter } from "./types";
import { ENDPOINTS } from "@/app/constants";

const DEFAULT_TYPES: TGameType[] = ["0"]

export const INITIAL_FILTER_STATE: TGamesFilter = {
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

export const PAGES_WITH_FILTER = {
  game: [ENDPOINTS.GAMES],
  companies: [ENDPOINTS.COMPANIES]
}