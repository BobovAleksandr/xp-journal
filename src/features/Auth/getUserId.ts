import { headers } from "next/headers";
import { auth } from "@/auth";

// Id текущего пользователя из сессии. Единственный доверенный источник userId для server actions.
export async function getUserId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) throw new Error("Требуется авторизация");
  return userId;
}
