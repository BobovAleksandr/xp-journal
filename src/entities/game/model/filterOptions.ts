// Справочники для фильтров. Без импортов SVG и компонентов: файл используется и в proxy (edge).

// Статусы игры пользователя
export const USER_STATUS_KEYS = [
  "toPlay",
  "playing",
  "completed",
  "notCompleted",
  "inProgress",
] as const;

export type TUserGameStatusKey = (typeof USER_STATUS_KEYS)[number];

// Статусы, при которых игру можно оценить: в неё уже играли (или играют). У «Хочу пройти»
// и «Не пройдена» оценки нет
export const RATED_STATUSES: readonly TUserGameStatusKey[] = ["playing", "completed", "inProgress"];

export const isRatedStatus = (status: TUserGameStatusKey): boolean =>
  RATED_STATUSES.includes(status);

// Максимальная длина личной заметки об игре: заметка краткая, не рецензия
export const GAME_NOTE_MAX_LENGTH = 300;

// Максимально возможный рейтинг для игр
// Влияет на количество отображаемых звезд на странице игры
export const MAXIMUM_GAME_RATING = 10;

export const GAME_TYPE = {
  "0": "Основная игра",
  "1": "DLC",
  "2": "Дополнение",
  "3": "Сборник",
  "4": "Отдельное дополнение",
  "5": "Мод",
  "6": "Эпизод",
  "7": "Сезон",
  "8": "Ремейк",
  "9": "Ремастер",
  "10": "Расширенное издание",
  "11": "Порт",
  "12": "Форк",
  "14": "Обновление",
} as const;

export const GAME_TYPE_KEYS = Object.keys(GAME_TYPE) as TGameType[];

export type TGameType = keyof typeof GAME_TYPE;


// Жанры IGDB (id -> название)
export const GENRES = {
  "12": "RPG",
  "31": "Приключение",
  "5": "Шутер",
  "15": "Стратегия",
  "16": "Пошаговая стратегия",
  "11": "Стратегия в реальном времени",
  "24": "Тактика",
  "13": "Симулятор",
  "14": "Спорт",
  "10": "Гонки",
  "4": "Файтинг",
  "8": "Платформер",
  "9": "Головоломка",
  "25": "Hack and slash",
  "33": "Аркада",
  "34": "Визуальная новелла",
  "2": "Квест",
  "36": "MOBA",
  "35": "Карточная / настольная",
  "26": "Викторина",
  "7": "Музыкальная",
  "30": "Пинбол",
  "32": "Инди",
} as const;

export type TGenre = keyof typeof GENRES;
// Порядок в списке: по алфавиту (ключи-числа JS сортирует по возрастанию, поэтому порядок задаём явно)
export const GENRE_KEYS = (Object.keys(GENRES) as TGenre[]).sort((a, b) =>
  GENRES[a].localeCompare(GENRES[b], "ru")
);

// Платформы IGDB (id -> название), самые востребованные
export const PLATFORMS = {
  "6": "PC",
  "167": "PlayStation 5",
  "48": "PlayStation 4",
  "9": "PlayStation 3",
  "8": "PlayStation 2",
  "7": "PlayStation",
  "46": "PS Vita",
  "169": "Xbox Series X|S",
  "49": "Xbox One",
  "12": "Xbox 360",
  "508": "Nintendo Switch 2",
  "130": "Nintendo Switch",
  "41": "Wii U",
  "5": "Wii",
  "37": "Nintendo 3DS",
  "14": "Mac",
  "3": "Linux",
  "39": "iOS",
  "34": "Android",
} as const;

export type TPlatform = keyof typeof PLATFORMS;
// Порядок в списке: самые востребованные первыми, как в PLATFORMS выше
export const PLATFORM_KEYS = [
  "6", "167", "48", "9", "8", "7", "46", "169", "49", "12",
  "508", "130", "41", "5", "37", "14", "3", "39", "34",
] as TPlatform[];
