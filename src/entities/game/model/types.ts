import { TGameStatus, TGameType, TUserGameStatusKey, TWebsiteType } from "./constants";

// Тип данных игры с IGDB
export type TGameIgdb = {
  id: number;
  slug: string;
  name: string;
  cover?: TIgdbImage;
  first_release_date?: number;
  collections?: TCollection[];
  involved_companies: TInvolvedCompany[];
  screenshots: TIgdbScreenshot[];
  videos: TIgdbVideo[];
  websites: TWebsite[];
  game_type: TGameType;
  game_status: TGameStatus;
  dlcs?: number[];
  platforms: TPltaform[];
  genres: TGenre[];
  expansions?: TIgdbExpansion[];
  release_dates?: TIgdbReleaseDate[];
  summary?: string;
};

export type TIgdbReleaseDate = {
  platform?: number;
  date?: number;
};

// Тип данных игры в проекте
export type TGameClient = Omit<TGameIgdb,
  "first_release_date" |
  "involved_companies" |
  "game_type" |
  "game_status" |
  "cover" |
  "screenshots" |
  "videos" |
  "collections" |
  "expansions" |
  "release_dates"
> & {
  releaseDate?: number;
  // Самая ранняя дата выхода на каждой платформе: id платформы → unix-время
  platformReleases?: Record<string, number>;
  companies: TInvolvedCompany[];
  gameType: TGameType;
  gameStatus: TGameStatus;
  cover?: TClientImage;
  screenshots: TClientScreenshot[];
  videos: TClientVideo[];
  collection?: TCollection;
  expansions?: TClientExpansion[];
}

// Тип данных игры пользователя из БД
export type TGameUser = {
  id: number;
  status: TUserGameStatusKey;
  rating: number;
  platinum: boolean;
  note?: string | null;
  completedAt?: Date | null;
}

// Тип данных игр для главной страницы с IGDB
export type TIgdbGames = Pick<TGameIgdb, "id" | "name" | "cover" | "slug"> & {
  game_type?: TGameType;
  first_release_date?: number;
  genres?: number[];
  platforms?: number[];
}

// Тип данных игр для главной страницы для клиента
export type TClientGame = Pick<TGameClient, "id" | "name" | "cover" | "slug">

// Дата прохождения у клиента — строка YYYY-MM-DD (Date через границу сервер/клиент не нужен)
export type TUserGameFull = Omit<TGameUser, "completedAt"> & { completedAt?: string } & TClientGame;

export type TIgdbImage = {
  id: number;
  image_id: string;
};

export type TClientImage = Omit<TIgdbImage, "image_id"> & {
  imageId: string;
}

export type TCollection = {
  slug: string;
  name: string;
};

export type TCompany = {
  name: string;
  slug: string;
};

export type TInvolvedCompany = {
  company: TCompany;
  developer: boolean;
  publisher: boolean;
};

export type TIgdbScreenshot = {
  id: number;
  image_id: string;
};

export type TClientScreenshot = Omit<TIgdbScreenshot, "image_id"> & {
  imageId: string;
}

export type TIgdbVideo = {
  id: number;
  video_id: string;
};

export type TClientVideo = Omit<TIgdbVideo, "video_id"> & {
  videoId: string;
};

export type TWebsite = {
  id: number;
  url: string;
  type?: TWebsiteType;
};

export type TPltaform = {
  id: number;
  name: string;
}

export type TGenre = {
  id: number;
  name: string;
}

export type TIgdbExpansion = {
  id: number;
  cover: TIgdbImage;
  name: string;
  slug: string;
  first_release_date?: number;
}

export type TClientExpansion = Omit<TIgdbExpansion, "cover" | "first_release_date"> & {
  cover: TClientImage;
  releaseDate?: number;
}

export type TIgdbSearchGame = {
  id: number;
  name: string;
  slug: string;
  first_release_date?: number;
  cover?: { id: number; image_id: string };
  version_parent?: number;
}

export type TClientSearchGame = Omit<TIgdbSearchGame, "first_release_date" | "cover"> & {
  releaseDate?: number;
  cover?: { id: number; imageId: string };
}


// Игра для блоков главной страницы (релизы, похожие игры)
export type TReleaseGame = TClientGame & {
  releaseDate?: number;
}

// Главная игра дня: расширенные данные для большой карточки
export type THeroGame = TReleaseGame & {
  screenshot?: string;
  summary?: string;
  genres: string[];
  platforms: string[];
  developers: string[];
}

export type TTodayReleases = {
  hero: THeroGame | null;
  others: TReleaseGame[];
}

// Похожая игра: sources — игры пользователя, на которые она похожа (по частоте считаем релевантность)
export type TSimilarGame = TClientGame & {
  sources: string[];
}


// Игра серии: дата релиза нужна, чтобы выстроить части по порядку
export type TSeriesGame = TClientGame & {
  releaseDate?: number;
}

// Другая версия игры: оригинал, ремейк, ремастер или порт
export type TGameVersionKind = "original" | "remake" | "remaster" | "port";

export type TGameVersion = TSeriesGame & {
  kind: TGameVersionKind;
}

// Среднее время прохождения в секундах (по данным игроков IGDB)
export type TTimeToBeat = {
  hastily?: number;
  normally?: number;
  completely?: number;
}
