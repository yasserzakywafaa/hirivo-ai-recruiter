import APP_CONSTANTS from "../../../lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { MetadataRoute } from "next";
import routes from "@/src/lib/application/routes";

export default async function staticPagesSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONSTANTS.URL;

  const publicRoutes = [
    "",
    routes.bookDiscoveryCall,
    routes.tryDemo,
    routes.imprint,
    routes.pricing,
    routes.privacyPolicy,
    routes.product,
    routes.termsAndConditions,
    routes.auth.login,
    routes.auth.register,
  ];

  return Object.values(LocaleCodeEnum).flatMap((locale) =>
    publicRoutes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.9,
    }))
  );
}
