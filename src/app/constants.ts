export const PUBLIC_ROUTES = {
  HOME: '/',
  GAMES: '/games/',
  COMPANIES: '/companies/',
  COLLECTIONS: '/series/',
  SEARCH: '/search/',
} as const;

export const GUEST_ONLY_ROUTES = {
  LOGIN: '/login/',
} as const;

export const AUTH_ONLY_ROUTES = {
  MY_GAMES: '/games/',
  SETTINGS: '/settings/',
} as const;

export const ENDPOINTS = {
  GAMES: 'games/',
  COLLECTIONS: 'collections/',
  COMPANIES: 'involved_companies/',
  COMPANIES_LIST: 'companies/',
  POPULARITY: 'popularity_primitives/',
  TIME_TO_BEAT: 'game_time_to_beats/',
}

// URL сервера IGDB API
export const BASE_URL = "https://api.igdb.com/v4/"


