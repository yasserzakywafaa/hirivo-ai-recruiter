import APP_CONSTANTS from "../../../lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { MetadataRoute } from "next";
import routes from "@/src/lib/application/routes";

export default async function staticPagesSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONSTANTS.MAIN_URL;
  const appUrl = APP_CONSTANTS.APP_URL;

  // Main website routes
  const mainDomainRoutes = [
    "",
    routes.bookDiscoveryCall,
    routes.tryDemo,
    routes.imprint,
    routes.pricing,
    routes.privacyPolicy,
    routes.product,
    routes.termsAndConditions,
  ];
  const mainDomainEntries = Object.values(LocaleCodeEnum).flatMap((locale) =>
    mainDomainRoutes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as "weekly",
      priority: route === "" ? 1 : 0.9,
    }))
  );

  // App subdomain routes (dashboard and related)
  const appSubdomainRoutes = [
    routes.unauthorized,
    routes.auth.login,
    routes.auth.register,
  ];
  const appSubdomainEntries = Object.values(LocaleCodeEnum).flatMap((locale) =>
    appSubdomainRoutes.map((route) => ({
      url: `${appUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as "weekly",
      priority: 0.8,
    }))
  );

  return [...mainDomainEntries, ...appSubdomainEntries];
}
