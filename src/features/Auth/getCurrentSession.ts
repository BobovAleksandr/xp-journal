import { io } from "next/cache";
import { auth } from "../../auth";

export default async function getCurrentSession(cookies: string) {
  // better-auth внутри читает текущее время (new Date()). Сессия зависит от запроса,
  // поэтому явно помечаем чтение как выполняемое во время запроса, а не при предрендере
  await io();

  const session = await auth.api.getSession({
    headers: {
      cookie: cookies,
    },
  });

  return session;
}
