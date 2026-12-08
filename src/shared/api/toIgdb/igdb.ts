// Токен Twitch (IGDB) кэшируется в памяти процесса
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;

  // Без client secret используем статичный токен из env (он истекает ~раз в 60 дней)
  if (!clientId || !clientSecret) {
    return process.env.IGDB_ACCESS_TOKEN!;
  }

  // Запас в минуту до истечения
  if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
    return cachedToken.value;
  }

  const response = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: "POST" }
  );

  if (!response.ok) {
    throw new Error(`Не удалось получить токен IGDB: ${response.status}`);
  }

  const data: { access_token: string; expires_in: number } =
    await response.json();

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  return cachedToken.value;
}

export async function getIgdbHeaders(): Promise<Record<string, string>> {
  return {
    "Client-ID": process.env.IGDB_CLIENT_ID!,
    Authorization: `Bearer ${await getAccessToken()}`,
  };
}

const SLUG_REGEX = /^[a-z0-9][a-z0-9-_.]*$/i;

// slug подставляется прямо в тело запроса IGDB, поэтому проверяем его строго
export function isValidSlug(slug: string): boolean {
  return slug.length <= 200 && SLUG_REGEX.test(slug);
}

// Для произвольных строк (поиск): экранируем кавычки и обратные слэши
export function escapeIgdbString(value: string): string {
  return value.replace(/[\\"]/g, "\\$&").replace(/[\r\n]+/g, " ");
}
