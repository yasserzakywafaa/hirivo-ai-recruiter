import { NextRequest, NextResponse } from "next/server";
import routes, { extractDashboardRoutes } from "./lib/application/routes";

import APP_CONSTANTS from "./lib/application/shared/app_constants";
import { UserRoleEnum } from "./lib/types/user";
import createMiddleware from "next-intl/middleware";
import jwt from "jsonwebtoken";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const APP_SUBDOMAIN = "app";
const DEV_SUBDOMAIN = "dev";
const WWW_SUBDOMAIN = "www";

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

    console.log("🔍 getUserFromRequest:>>>", {
      decoded,
    });

    const user = {
      _id: decoded._id,
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name,
      roles: decoded.role, // JWT has 'role' field with array value
      companyId: decoded.companyId,
      status: decoded.status,
    };

    return user;
  } catch (error) {
    console.error("❌ Error parsing user from request:", error);
    return null;
  }
};

const dashboardRoutes = extractDashboardRoutes(routes.dashboard);
const APP_SUBDOMAIN_ROUTES = [
  ...dashboardRoutes,
  routes.auth.login,
  routes.auth.register,
  routes.unauthorized,
];

const middleware = (request: NextRequest) => {
  const hostname = request.headers.get("host") || "";
  const pathname = request.nextUrl.pathname;

  // Extract locale and get the path without locale for route checking
  const firstSegment = pathname.split("/")[1]?.toLowerCase() || "";
  const hasValidLocalePrefix = ALLOWED_LOCALES.includes(firstSegment);
  const cookieLocale = getCookieLocale(request);
  const locale = hasValidLocalePrefix
    ? firstSegment
    : cookieLocale || routing.defaultLocale;

  const pathWithoutLocale = hasValidLocalePrefix
    ? pathname.replace(/^\/[a-zA-Z-]+/, "") || "/"
    : pathname;

  // ADMIN ROUTE PROTECTION - Check this BEFORE subdomain logic
  const adminProtectionResult = handleAdminRouteProtection(
    request,
    pathname,
    hasValidLocalePrefix,
    locale
  );
  // If admin protection returns a redirect, return it immediately
  if (adminProtectionResult) {
    return adminProtectionResult;
  }
  // //////////////////////////////////////////////////////////////

  // Subdomain canonicalization (forcing www./app./dev.) is only meant for the
  // multi-subdomain production setup. It is opt-in via
  // NEXT_PUBLIC_ENABLE_SUBDOMAIN_ROUTING. For single-domain deploys (the
  // default — e.g. a Vercel URL or a custom domain like recruiter.example.com)
  // we skip it entirely; otherwise the app would redirect the host to a
  // www.<host> that isn't configured, causing ERR_TOO_MANY_REDIRECTS.
  const subdomainRoutingEnabled =
    process.env.NEXT_PUBLIC_ENABLE_SUBDOMAIN_ROUTING === "true";

  // Skip subdomain logic for localhost development or single-domain deploys
  if (hostname.includes("localhost") || !subdomainRoutingEnabled) {
    return handleLocaleRouting(request, pathname);
  }

  // Check if the current path should be on app subdomain
  const shouldBeOnAppSubdomain = APP_SUBDOMAIN_ROUTES.some((route) => {
    if (typeof route === "string") {
      return pathWithoutLocale.startsWith(route);
    }
    return false;
  });

  // Determine environment and subdomain type
  const isDev = hostname.startsWith("dev") || hostname.startsWith("dev-app");
  const isAppSubdomain =
    hostname.includes("-app") || hostname.startsWith("app.");
  const isMainSubdomain =
    !isAppSubdomain &&
    (hostname.startsWith("www") || hostname.startsWith("dev"));

  // Canonicalize host: compute the desired host once and redirect only if different
  const baseDomain = hostname.replace(/^(dev-app\.|dev\.|app\.|www\.)/, "");
  const desiredHost = isDev
    ? shouldBeOnAppSubdomain
      ? `${DEV_SUBDOMAIN}-${APP_SUBDOMAIN}.${baseDomain}`
      : `${DEV_SUBDOMAIN}.${baseDomain}`
    : shouldBeOnAppSubdomain
    ? `${APP_SUBDOMAIN}.${baseDomain}`
    : `${WWW_SUBDOMAIN}.${baseDomain}`;

  console.log("🔍 middleware:>>>", {
    hostname,
    pathname,
    pathWithoutLocale,
    locale,
    isAppSubdomain,
    isMainSubdomain,
    shouldBeOnAppSubdomain,
    isDev,
    desiredHost,
    willRedirect: hostname !== desiredHost,
    isAuthRoute:
      pathWithoutLocale.startsWith("/login") ||
      pathWithoutLocale.startsWith("/register") ||
      pathWithoutLocale.startsWith("/logout"),
  });

  if (hostname !== desiredHost) {
    const url = new URL(request.url);
    url.hostname = desiredHost;
    console.log(`🔍 Redirecting to canonical subdomain: ${url.toString()}`);
    console.log(`🔍 Redirect details:`, {
      from: hostname,
      to: desiredHost,
      pathname,
      shouldBeOnAppSubdomain,
    });
    return NextResponse.redirect(url);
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

      console.log("🔍 No admin rights. Redirecting to unauthorized:>>>", {
        isAdminRoute,
        user,
        withAdminRights,
      });

      return NextResponse.redirect(unauthorizedUrl);
    }
  }
};

const handleLocaleRouting = (request: NextRequest, pathname: string) => {
  const EXCLUDED_PREFIXES: string[] = [];
  const shouldIgnoreLocaleRouting = EXCLUDED_PREFIXES.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix)
  );

  if (shouldIgnoreLocaleRouting) {
    console.log("🔍 Skipping locale routing for excluded prefix");
    return;
  }

  console.log("🔍 handleLocaleRouting:", {
    pathname,
    shouldIgnoreLocaleRouting,
    excludedPrefixes: EXCLUDED_PREFIXES,
  });

  // Handle the case where pathname is just a locale (e.g., "/en")
  if (pathname === "/" || pathname === "") {
    console.log("🔍 Handling root path with intlMiddleware");
    return intlMiddleware(request);
  }

  const response = intlMiddleware(request);
  const firstSegment = pathname.split("/")[1]?.toLowerCase() || "";
  const cookieLocale = getCookieLocale(request);
  const locale = ALLOWED_LOCALES.includes(firstSegment)
    ? firstSegment
    : cookieLocale || routing.defaultLocale;

  console.log("🔍 Setting locale cookie:", {
    firstSegment,
    cookieLocale,
    finalLocale: locale,
  });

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
