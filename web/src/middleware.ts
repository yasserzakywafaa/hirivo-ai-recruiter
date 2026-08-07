import { NextRequest } from "next/server";

import APP_CONSTANTS from "./lib/application/shared/app_constants";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const ALLOWED_LOCALES = APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) =>
  lang.CODE.toLowerCase()
);

const getCookieLocale = (request: NextRequest): string | undefined => {
  const cookie = request.cookies.get(APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE);
  const value = cookie?.value?.toLowerCase();
  return value && ALLOWED_LOCALES.includes(value) ? value : undefined;
};

const middleware = (request: NextRequest) => {
  const pathname = request.nextUrl.pathname;
  return handleLocaleRouting(request, pathname);
};

const handleLocaleRouting = (request: NextRequest, pathname: string) => {
  if (pathname === "/" || pathname === "") {
    return intlMiddleware(request);
  }

  const response = intlMiddleware(request);
  const firstSegment = pathname.split("/")[1]?.toLowerCase() || "";
  const cookieLocale = getCookieLocale(request);
  const locale = ALLOWED_LOCALES.includes(firstSegment)
    ? firstSegment
    : cookieLocale || routing.defaultLocale;

  response.cookies.set(
    APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE,
    String(locale),
    { path: "/" }
  );

  return response;
};

export default middleware;

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
