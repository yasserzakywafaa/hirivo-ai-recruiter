import { cookies as nextCookies, headers as nextHeaders } from "next/headers";

import APP_CONSTANTS from "../application/shared/app_constants";
import { EEA_COUNTRIES } from "../countries";

export const getCookiePolicySSR = async () => {
  const {
    COOKIES: {
      COOKIE_POLICY_KEY,
      COOKIE_POLICY_VALUE_ACCEPTED,
      COOKIE_POLICY_VALUE_REJECTED,
    },
    IS_LOCAL,
  } = APP_CONSTANTS;
  // Get cookies and headers using Next.js server helpers
  const cookieStore = await nextCookies();
  const headerStore = await nextHeaders();
  const vercelCountryCode = headerStore
    .get("x-vercel-ip-country")
    ?.toUpperCase();
  const customCountryCode = headerStore.get("x-country-code")?.toUpperCase();
  const userCountryCode = vercelCountryCode || customCountryCode || "";

  if (!IS_LOCAL) {
    console.log("getCookiePolicySSR:>>>", {
      vercelCountryCode,
      customCountryCode,
      userCountryCode,
    });
  }

  // Cookie consent logic
  const cookieConsent = cookieStore.get(COOKIE_POLICY_KEY)?.value;
  const hasConsent =
    cookieConsent === COOKIE_POLICY_VALUE_ACCEPTED ||
    cookieConsent === COOKIE_POLICY_VALUE_REJECTED;

  // Show banner only for EEA and if no consent
  const showCookieBanner = EEA_COUNTRIES.has(userCountryCode) && !hasConsent;

  return { userCountryCode, showCookieBanner };
};
