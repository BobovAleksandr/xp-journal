import {
  TClientImage,
  TCollection,
  TGameClient,
  TIgdbGames,
  TIgdbImage
} from "@/entities/game/model/types";

export type TCompanyLink = {
  id: number;
  name: string;
  slug: string;
}

export type TIgdbCompany = {
  id: number;
  country?: number;
  created_at?: number;
  logo?: TIgdbImage;
  name: string;
  parent?: TCompanyLink;
  status?: TCompanyStatus;
  // Компания, в которую переименована эта (для status = 3)
  changed_company_id?: number;
}

export type TClientCompany = Omit<TIgdbCompany, "created_at" | "logo" | "changed_company_id"> & {
  createdAt?: number;
  logo?: TClientImage;
  children: TCompanyLink[];
  // Прежние названия (компании, переименованные в эту) и новое название, если эту переименовали
  previousNames: TCompanyLink[];
  renamedTo?: TCompanyLink;
}

type TCompanyStatuses = {
  developer: boolean;
  publisher: boolean;
}

export type TIgdbCompanyGame =
  TIgdbGames
  & { collections?: TCollection[] }

// Игра компании со всеми данными для фильтров (на сервере)
export type TClientCompanyGame =
  Pick<TGameClient, "name" | "id" | "cover" | "slug">
  & Pick<TIgdbGames, "game_type" | "first_release_date" | "genres" | "platforms">
  & TCompanyStatuses
  & { series: TCollection[] }

// Игра компании для плитки (на клиенте)
export type TCompanyGameCard =
  Pick<TClientCompanyGame, "id" | "name" | "slug" | "cover" | "developer" | "publisher"> & {
    releaseDate?: number;
  }

// Франшиза компании и роли, в которых компания участвовала в её играх
export type TCompanySeries = TCollection & TCompanyStatuses

export const COMPANY_STATUSES = {
  0: "Действующая",
  1: "Закрыта",
  2: "Объединена",
  3: "Переименована",
} as const;

export type TCompanyStatus = keyof typeof COMPANY_STATUSES;
