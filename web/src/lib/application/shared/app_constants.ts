import { LocaleCodeEnum } from "../../types/locales";
import { SupportedLanguages } from "../../types/languages";

const APP_CONSTANTS = {
  DESIGN: {
    LOCAL_STORAGE_APP_THEME: "appTheme",
  },
  LOCALES: {
    DEFAULT: "en",
    LANGUAGES: [
      {
        CODE: "en",
        LABEL: "EN",
        NAME: "English",
        FLAG: "/images/languages/uk_flag.png",
        ALT: "UK Flag",
      },
      {
        CODE: "de",
        LABEL: "DE",
        NAME: "Deutsch",
        FLAG: "/images/languages/germany_flag.png",
        ALT: "Germany Flag",
      },
      {
        CODE: "ar",
        LABEL: "AR",
        NAME: "Arabic",
        FLAG: "/images/languages/ksa_flag.png",
        ALT: "KSA Flag",
      },
    ],
  },
  CURRENCIES: ["USD", "EUR", "GBP", "AED", "SAR", "EGP"],

  // Variables
  DEV_CLIENT_PORT: process.env.NEXT_PUBLIC_PORT,
  DEV_SERVER_PORT: process.env.NEXT_PUBLIC_SERVER_PORT,
  DEV_API_URL: process.env.NEXT_PUBLIC_DEV_API_URL,
  PROD_API_URL: process.env.NEXT_PUBLIC_PROD_API_URL,

  // Environment
  IS_LOCAL: process.env.NEXT_PUBLIC_ENV === "local",
  IS_DEV: process.env.NEXT_PUBLIC_ENV === "development",
  IS_PROD: process.env.NEXT_PUBLIC_ENV === "production",

  // Tracking
  GOOGLE_ANALYTICS_ID: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,
  GOOGLE_TAG_MANAGER_ID: process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID,

  // Auth
  GOOGLE_OAUTH_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID,
  LOCAL_STORAGE: {
    TOKEN: "token",
    USER: "user",
    AUTHENTICATED: "isAuthenticated",
    GOOGLE_CONNECTION_INTENT: "google_connection_intent",
    MICROSOFT_CONNECTION_INTENT: "microsoft_connection_intent",
  },
  SESSION_STORAGE: {
    TOKEN: "token",
    USER: "user",
    AUTHENTICATED: "isAuthenticated",
  },
  COOKIES: {
    COOKIE_POLICY_KEY: "cookiePolicy",
    COOKIE_POLICY_VALUE_ACCEPTED: "cookiePolicyAccepted",
    COOKIE_POLICY_VALUE_REJECTED: "cookiePolicyRejected",
    COOKIE_NEXT_LOCALE: "NEXT_LOCALE",
    TOKEN: "token",
  },
  APP_THEME_CLASS: {
    DARK: "dark",
    LIGHT: "light",
  },
  MAX_SUPPORT_LIMIT_FREE: 4,
  MAX_MINUTES_LIMIT_FREE: 10,
  MAX_MINUTES_LIMIT_BASIC: 180,
  MAX_MINUTES_LIMIT_STANDARD: 420,
  MAX_MINUTES_LIMIT_GROWTH: 780,
  MAX_MINUTES_LIMIT_ENTERPRISE: 1000,

  // Invitation Codes Configuration
  INVITATION_CODES: [
    {
      code: "SPECIAL",
      maxMinutes: 100,
      description: "Special Demo Plan",
      isActive: true,
    },
    {
      code: "X7LMTYS",
      maxMinutes: 100,
      description: "Special Demo Plan",
      isActive: true,
    },
    {
      code: "PH20MINOFF",
      maxMinutes: 20,
      description: "20 conversational minutes free",
      isActive: true,
    },
  ],

  MAX_CANDIDATES_LIMIT_FREE: 10,
  MAX_CANDIDATES_LIMIT_BASIC: 1000,
  MAX_CANDIDATES_LIMIT_STANDARD: 200,
  MAX_CANDIDATES_LIMIT_GROWTH: 300,
  MAX_CANDIDATES_LIMIT_ENTERPRISE: 400,
  REQUEST_FILE_NAME: "uploadedFile",
  // Same video used for every locale.
  HERO_VIDEO: "https://hirivo.s3.eu-west-2.amazonaws.com/olivia_character.mp4",

  //  Main URL (Marketing Pages)
  MAIN_URL:
    process.env.NEXT_PUBLIC_ENV === "local"
      ? `http://localhost:${process.env.NEXT_PUBLIC_PORT}`
      : process.env.NEXT_PUBLIC_ENV === "development"
      ? process.env.NEXT_PUBLIC_DEV_MAIN_URL || ""
      : process.env.NEXT_PUBLIC_PROD_MAIN_URL || "",

  // App URL (Dashboard)
  APP_URL:
    process.env.NEXT_PUBLIC_ENV === "local"
      ? `http://localhost:${process.env.NEXT_PUBLIC_PORT}`
      : process.env.NEXT_PUBLIC_ENV === "development"
      ? process.env.NEXT_PUBLIC_DEV_APP_URL || ""
      : process.env.NEXT_PUBLIC_PROD_APP_URL || "",

  // Tavus Config
  TAVUS_PERSONA: {
    TEST: process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_EN"],
    PERSONA_ID_BY_LANGUAGE: (language: SupportedLanguages) => {
      switch (language) {
        case SupportedLanguages.en:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_EN"];

        case SupportedLanguages.de:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_DE"];

        case SupportedLanguages.ar:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_AR"];

        default:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_EN"];
      }
    },
    PERSONA_ID_BY_LOCALE: (locale: LocaleCodeEnum) => {
      switch (locale) {
        case LocaleCodeEnum.ENGLISH:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_EN"];

        case LocaleCodeEnum.GERMAN:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_DE"];

        case LocaleCodeEnum.ARABIC:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_AR"];

        default:
          return process.env["NEXT_PUBLIC_TAVUS_PERSONA_ID_EN"];
      }
    },
    REPLICA_ID: process.env.NEXT_PUBLIC_TAVUS_REPLICA_ID,
    USE_DYNAMIC_CONFIG:
      process.env.NEXT_PUBLIC_TAVUS_USE_DYNAMIC_CONFIG === "true",
  },
  CONTACT: {
    BOOK_DISCOVERY_CALL_IFRAME_LINK:
      "https://calendly.com/hirivo-demo/30min",
  },
};

export default APP_CONSTANTS;
