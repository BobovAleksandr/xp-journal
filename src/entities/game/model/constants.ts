import SteamIcon from './../ui/GameSiteLink/assets/icons/steam.svg'
import EgsIcon from './../ui/GameSiteLink/assets/icons/egs.svg'
import GogIcon from './../ui/GameSiteLink/assets/icons/gog.svg'
import WebIcon from './../ui/GameSiteLink/assets/icons/web.svg'
import DiscordIcon from './../ui/GameSiteLink/assets/icons/discord.svg'
import YoutubeIcon from './../ui/GameSiteLink/assets/icons/youtube.svg'
import TwitchIcon from './../ui/GameSiteLink/assets/icons/twitch.svg'
import notCompletedIcon from "@/shared/assets/xmark-shape.svg";
import inProgressIcon from "@/shared/assets/pause.svg";
import completedIcon from "@/shared/assets/check-shape.svg";
import toPlayIcon from "@/shared/assets/bookmark.svg";
import playingIcon from "@/shared/assets/infinity.svg";
import { USER_STATUS_KEYS, type TUserGameStatusKey } from "./filterOptions";

export * from "./filterOptions";

export const USER_GAME_STATUSES: Record<
  TUserGameStatusKey,
  { value: string; icon: typeof toPlayIcon }
> = {
  toPlay: {
    value: 'Хочу пройти',
    icon: toPlayIcon,
  },
  // Играю постоянно: для игр без конца (MMO, сервисные игры вроде Overwatch)
  playing: {
    value: 'Играю',
    icon: playingIcon,
  },
  completed: {
    value: 'Пройдена',
    icon: completedIcon,
  },
  notCompleted: {
    value: 'Не пройдена',
    icon: notCompletedIcon,
  },
  inProgress: {
    value: 'Не закончена',
    icon: inProgressIcon,
  },
};

export const BEFORE_RELEASE_STATUSES: TUserGameStatusKey[] = [
  "notCompleted",
  "toPlay",
];

export const STATUS_KEYS: TUserGameStatusKey[] = [...USER_STATUS_KEYS];


export type TUserGameStatusValue = typeof USER_GAME_STATUSES[TUserGameStatusKey]

export const WEBSITE_TYPE = {
  "1": { title: "Официальный сайт", icon: WebIcon },
  "6": { title: "Twitch", icon: TwitchIcon },
  "9": { title: "YouTube", icon: YoutubeIcon },
  "13": { title: "Steam", icon: SteamIcon },
  "16": { title: "Epic Games Store", icon: EgsIcon },
  "17": { title: "GOG", icon: GogIcon },
  "18": { title: "Discord", icon: DiscordIcon }
} as const;

export type TWebsiteType = keyof typeof WEBSITE_TYPE;

// Отображаем не все статусы
export const GAME_STATUS = {
  // "1": "Вышла",
  "2": "Альфа",
  "3": "Бета",
  "4": "Ранний доступ",
  // "5": "Оффлайн",
  "6": "Отменена",
  // "7": "Слухи",
  // "8": "Снята с продажи",
} as const;

export type TGameStatus = keyof typeof GAME_STATUS;
