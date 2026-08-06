import APP_CONSTANTS from "../lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Generate disallow rules for all locales
  const disallowRules = Object.values(LocaleCodeEnum).flatMap((locale) => [
    `/${locale}/dashboard/*`,
  ]);

  return {
    host: APP_CONSTANTS.MAIN_URL,
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/_next/data/",
          "/api/",
          "/error",
          "/404",
          "/500",
          "/room-test/",
          ...disallowRules,
        ],
      },
    ],
    sitemap: `${APP_CONSTANTS.MAIN_URL}/sitemaps/sitemap.xml`,
  };
}
