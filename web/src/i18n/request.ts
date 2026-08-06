import { RequestConfig, getRequestConfig } from "next-intl/server";

import APP_CONSTANTS from "../lib/application/shared/app_constants";
import { hasLocale } from "next-intl";

export default getRequestConfig(
  async ({ requestLocale }): Promise<RequestConfig> => {
    // Typically corresponds to the `[locale]` segment
    const requested = await requestLocale;
    const locale = hasLocale(
      APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) => lang.CODE),
      requested
    )
      ? requested
      : APP_CONSTANTS.LOCALES.DEFAULT;

    return {
      locale,
      messages: (await import(`../../messages/${locale}.json`)).default,
    };
  }
);
