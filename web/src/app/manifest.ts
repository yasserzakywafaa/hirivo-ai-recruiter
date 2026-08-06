import { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "../i18n/routing";
import { white } from "../lib/application/shared/themes";

const manifest = async (): Promise<MetadataRoute.Manifest> => {
  const t = await getTranslations({
    locale: routing.defaultLocale,
  });

  return {
    dir: "ltr",
    start_url: "/",
    name: t("APP_NAME"),
    short_name: t("APP_NAME"),
    description: t("META_DATA.DESCRIPTION"),

    display: "standalone",
    orientation: "portrait",
    lang: routing.defaultLocale,
    display_override: ["fullscreen"],

    theme_color: white,
    background_color: white,
    icons: [
      {
        src: "/images/hirivo_mark.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    shortcuts: [],
    related_applications: [],
    scope: "/",
  };
};

export default manifest;
