import APP_CONSTANTS from "../lib/application/shared/app_constants";
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) =>
    lang.CODE.toLowerCase()
  ),
  defaultLocale: APP_CONSTANTS.LOCALES.DEFAULT,
});
