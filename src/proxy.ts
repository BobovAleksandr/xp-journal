import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_FILTER_STATE } from "./features/GamesFilter/model/constants";
import { convertFilterToUrl } from "./features/GamesFilter/actions/convertParams";
import { NON_PERSISTENT_KEYS } from "./features/GamesFilter/model/constants";

// Параметры для cookie: без поиска по названию, он действует только на текущей странице
function toCookieValue(search: string) {
  const params = new URLSearchParams(search);
  NON_PERSISTENT_KEYS.forEach((key) => params.delete(key));
  return params.toString();
}

export default function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const params = url.searchParams;
  const hasFiltersCookie = req.cookies.has('filters');

  let urlSearch = params.toString();

  // Если параметров нет
  if (params.toString() === '') {
    if (hasFiltersCookie) {
      urlSearch = req.cookies.get('filters')?.value || '';
    } else {
      urlSearch = convertFilterToUrl(DEFAULT_FILTER_STATE);
    }
  }

  // Если URL отличается от текущих параметров — делаем редирект
  if (urlSearch !== params.toString()) {
    const redirectUrl = url.clone();
    redirectUrl.search = urlSearch;
    const response = NextResponse.redirect(redirectUrl);

    response.cookies.set('filters', urlSearch, {
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });

    return response;
  }

  // Параметры уже в URL: обновляем куки, если их не было или фильтр изменился
  const cookieSearch = toCookieValue(urlSearch);
  if (cookieSearch && req.cookies.get('filters')?.value !== cookieSearch) {
    const response = NextResponse.next();
    response.cookies.set('filters', cookieSearch, {
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/games", "/series/:path*", "/companies/:path*"],
};
