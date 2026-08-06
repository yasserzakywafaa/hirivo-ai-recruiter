import APP_CONSTANTS from "../../../lib/application/shared/app_constants";
import { LandingPagesEnum } from "../../[locale]/(pages)/(landingPages)/[topic]/page";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { MetadataRoute } from "next";

export default async function landingPagesSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONSTANTS.MAIN_URL;
  const landingPages = Object.values(LandingPagesEnum);

  const routes = Object.values(LocaleCodeEnum).flatMap((locale) =>
    landingPages.map((topic) => `/${locale}/${topic}`)
  );

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
}
