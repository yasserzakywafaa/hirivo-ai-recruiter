import { NextRequest, NextResponse } from "next/server";
import routes from "./lib/application/routes";

import APP_CONSTANTS from "./lib/application/shared/app_constants";
import { UserRoleEnum } from "./lib/types/user";
import createMiddleware from "next-intl/middleware";
import jwt from "jsonwebtoken";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

// Only these are valid locales
const ALLOWED_LOCALES = APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) =>
  lang.CODE.toLowerCase()
);

const getCookieLocale = (request: NextRequest): string | undefined => {
  const cookie = request.cookies.get(APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE);
  const value = cookie?.value?.toLowerCase();
  return value && ALLOWED_LOCALES.includes(value) ? value : undefined;
};

const hasAdminRights = (user: any): boolean => {
  if (!user) return false;

  const roles = Array.isArray(user.roles) ? user.roles : [user.roles];
  const adminRoles = [UserRoleEnum.super_admin, UserRoleEnum.admin];

  return roles.some((role: UserRoleEnum) => adminRoles.includes(role));
};

const getUserFromRequest = (request: NextRequest) => {
  try {
    const authCookie = request.cookies.get(APP_CONSTANTS.COOKIES.TOKEN);
    if (!authCookie?.value) return null;

    const decoded = jwt.decode(authCookie.value) as any;
    if (!decoded) return null;

    return {
      _id: decoded._id,
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name,
      roles: decoded.role,
      companyId: decoded.companyId,
      status: decoded.status,
    };
  } catch (error) {
    console.error("❌ Error parsing user from request:", error);
    return null;
  }
};

const middleware = (request: NextRequest) => {
  const pathname = request.nextUrl.pathname;

  const firstSegment = pathname.split("/")[1]?.toLowerCase() || "";
  const hasValidLocalePrefix = ALLOWED_LOCALES.includes(firstSegment);
  const cookieLocale = getCookieLocale(request);
  const locale = hasValidLocalePrefix
    ? firstSegment
    : cookieLocale || routing.defaultLocale;

  const adminProtectionResult = handleAdminRouteProtection(
    request,
    pathname,
    hasValidLocalePrefix,
    locale
  );
  if (adminProtectionResult) {
    return adminProtectionResult;
  }

  return handleLocaleRouting(request, pathname);
};

const handleAdminRouteProtection = (
  request: NextRequest,
  pathname: string,
  hasValidLocalePrefix: boolean,
  locale: string
): NextResponse | void => {
  const isAdminRoute = pathname.includes(routes.dashboard.admin.root);

  if (isAdminRoute) {
    const user = getUserFromRequest(request);
    const withAdminRights = hasAdminRights(user);

    if (!withAdminRights) {
      const unauthorizedUrl = new URL(request.url);
      unauthorizedUrl.pathname = hasValidLocalePrefix
        ? `/${locale}/unauthorized`
        : "/unauthorized";

      return NextResponse.redirect(unauthorizedUrl);
    }
  }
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
