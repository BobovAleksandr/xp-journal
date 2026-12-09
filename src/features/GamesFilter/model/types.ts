import {
  TGameType,
  TGenre,
  TPlatform,
  TUserGameStatusKey,
} from "@/entities/game/model/filterOptions";

export type TGamesFilter = {
  // Поиск по названию среди игр текущей страницы
  name: string;
  gameStatus: TUserGameStatusKey[];
  gameType: TGameType[];
  genres: TGenre[];
  platforms: TPlatform[];
  // Франшизы (slug серий IGDB); используется на странице компании
  series: string[];
  // Диапазон дат релиза, формат YYYY-MM-DD; пустая строка — граница не задана
  releaseFrom: string;
  releaseTo: string;
  // Моя оценка, целое 0..MAXIMUM_GAME_RATING; пустая строка — граница не задана
  ratingFrom: string;
  ratingTo: string;
};

// Диапазон релиза в unix-секундах (как first_release_date в IGDB)
export type TReleaseRange = { from?: number; to?: number };

// Часть фильтра, которую можно применить к данным IGDB
export type TIgdbFilters = {
  gameTypes?: TGameType[];
  releaseRange?: TReleaseRange;
  genres?: TGenre[];
  platforms?: TPlatform[];
};
