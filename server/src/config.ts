import dotenv from "dotenv";
import path from "path";

dotenv.config();

const CONFIG = {
  DEV_PORT: process.env.DEV_PORT,
  PROD_PORT: process.env.PROD_PORT,

  // Environment
  NODE_ENV: process.env.NODE_ENV,
  IS_LOCAL: process.env.NODE_ENV === "local",
  IS_DEV: process.env.NODE_ENV === "development",
  IS_PROD: process.env.NODE_ENV === "production",
  LOCAL_CLIENT_URL: process.env.LOCAL_CLIENT_URL,
  LOCAL_SERVER_URL: process.env.LOCAL_SERVER_URL,

  // Public URLs
  PUBLIC_URL_SERVER_DEV: process.env.PUBLIC_URL_SERVER_DEV,
  PUBLIC_URL_SERVER_PROD: process.env.PUBLIC_URL_SERVER_PROD,
  PUBLIC_URLS_CLIENT_DEV: process.env.PUBLIC_URLS_CLIENT_DEV,
  PUBLIC_URLS_CLIENT_PROD: process.env.PUBLIC_URLS_CLIENT_PROD,

  // Paths
  FRONTEND_DEV_PATH: path.resolve("../client/public"),
  FRONTEND_BUILD_PATH: path.resolve("../client/build"),
  SERVE_STATIC_CONTENT: process.env.SERVE_STATIC_CONTENT,
  // Assets
  SERVER_ASSETS_PATH: process.env.SERVER_ASSETS_PATH,
  SERVER_UPLOADED_FILES_ABSOLUTE_PATH: path.resolve("./assets/uploadedFiles"),

  // APIs keys for AI
  OPENROUTER_API_KEY:
    process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY,
  OPENROUTER_DEFAULT_MODEL_NAME:
    process.env.OPENROUTER_DEFAULT_MODEL_NAME ||
    process.env.OPENAI_MODEL_NAME ||
    "openai/gpt-5-mini",
  AI_MAX_TOKENS: {
    DEFAULT: Number(process.env.AI_MAX_TOKENS_DEFAULT) || 4000,
  },
  // Openai (legacy env names — kept for file extraction and fallbacks)
  OPENAI_MODEL_NAME: process.env.OPENAI_MODEL_NAME,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,
  // Tavus
  TAVUS_API_KEY: process.env.TAVUS_API_KEY,

  // Database
  MONGODB_URI: process.env.MONGODB_URI,
  MONGODB_URI_DEV: process.env.MONGODB_URI_DEV,
  MONGODB_URI_PROD: process.env.MONGODB_URI_PROD,

  // Hosting
  HOST_AWS_S3_BUCKET_NAME_DEV: process.env.HOST_AWS_S3_BUCKET_NAME_DEV,
  HOST_AWS_S3_BUCKET_NAME_PROD: process.env.HOST_AWS_S3_BUCKET_NAME_PROD,
  HOST_AWS_ACCESS_KEY: process.env.HOST_AWS_ACCESS_KEY,
  HOST_AWS_SECRET_KEY: process.env.HOST_AWS_SECRET_KEY,
  HOST_AWS_REGION: process.env.HOST_AWS_REGION,
  // Google Cloud
  HOST_GOOGLE_CLOUD_PROJECT_ID: process.env.HOST_GOOGLE_CLOUD_PROJECT_ID,
  HOST_GOOGLE_CLOUD_CLIENT_EMAIL: process.env.HOST_GOOGLE_CLOUD_CLIENT_EMAIL,
  HOST_GOOGLE_CLOUD_PRIVATE_KEY: process.env.HOST_GOOGLE_CLOUD_PRIVATE_KEY,
  HOST_GOOGLE_CLOUD_PRIVATE_KEY_ID:
    process.env.HOST_GOOGLE_CLOUD_PRIVATE_KEY_ID,
  HOST_GOOGLE_CLOUD_BUCKET_NAME: process.env.HOST_GOOGLE_CLOUD_BUCKET_NAME,

  // Email Service
  SMTP: process.env.SMTP,
  SMTP_PORT: process.env.SMTP_PORT,
  EMAIL: process.env.EMAIL,
  PASSWORD: process.env.PASSWORD,

  // Gmail OAuth2 for Google Workspace (for group email sending)
  GMAIL_SENDER: process.env.GMAIL_SENDER,
  GMAIL_FORWARD_TO: process.env.GMAIL_FORWARD_TO,
  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID,
  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET,
  GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN,

  // Analytics
  GOOGLE_ANALYTICS_MEASUREMENT_ID: process.env.GOOGLE_ANALYTICS_MEASUREMENT_ID,
  GOOGLE_ANALYTICS_API_SECRET: process.env.GOOGLE_ANALYTICS_API_SECRET,
  GOOGLE_ANALYTICS_TRACKING_URL: (MEASUREMENT_ID: string, API_SECRET: string) =>
    `https://www.google-analytics.com/mp/collect?measurement_id=${MEASUREMENT_ID}&api_secret=${API_SECRET}`,

  // Stripe [TEST]
  STRIPE_TEST_PUB_KEY: process.env.STRIPE_TEST_PUB_KEY,
  STRIPE_TEST_SECRET_KEY: process.env.STRIPE_TEST_SECRET_KEY,
  STRIPE_TEST_WEBHOOK_SECRET: process.env.STRIPE_TEST_WEBHOOK_SECRET,

  // Stripe [LIVE]
  STRIPE_LIVE_PUB_KEY: process.env.STRIPE_LIVE_PUB_KEY,
  STRIPE_LIVE_SECRET_KEY: process.env.STRIPE_LIVE_SECRET_KEY,
  STRIPE_LIVE_WEBHOOK_SECRET: process.env.STRIPE_LIVE_WEBHOOK_SECRET,

  N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET,

  // Auth
  GOOGLE_OAUTH_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID,
  GOOGLE_OAUTH_CLIENT_SECRET: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  MICROSOFT_OAUTH_CLIENT_ID: process.env.MICROSOFT_OAUTH_CLIENT_ID,
  MICROSOFT_OAUTH_CLIENT_SECRET: process.env.MICROSOFT_OAUTH_CLIENT_SECRET,
  JWT_SECRET: process.env.JWT_SECRET,

  // App Constants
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
  LOCALES: {
    DEFAULT: "en",
    LANGUAGES: [
      {
        CODE: "en",
        LABEL: "EN",
        VARIANT: "English",
        NAME: "English",
      },
      {
        CODE: "de",
        LABEL: "DE",
        VARIANT: "German",
        NAME: "Deutsch",
      },
      {
        CODE: "ar",
        LABEL: "AR",
        VARIANT: "Arabic",
        NAME: "Arabic",
      },
    ],
  },
  DEFAULT_OPENAI_MODEL_NAME: "gpt-5-mini",

  // Server URL
  SERVER_URL:
    process.env.LOCAL_SERVER_URL ||
    (process.env.NODE_ENV === "development"
      ? process.env.PUBLIC_URL_SERVER_DEV
      : process.env.PUBLIC_URL_SERVER_PROD),

  // Client site URL (single domain)
  URL:
    process.env.LOCAL_CLIENT_URL ||
    (process.env.NODE_ENV === "development"
      ? process.env.PUBLIC_DEV_URL
      : process.env.PUBLIC_PROD_URL),

  // Google Indexing
  GOOGLE_INDEXING_DRY_RUN: process.env.GOOGLE_INDEXING_DRY_RUN,

  INTEGRATION: {
    TEST_PLATFORM_URL: (websiteUrl: string) => `${websiteUrl}/`,
    PUBLISH_PLATFORM_URL: (websiteUrl: string) => `${websiteUrl}/`,
  },
};

export default CONFIG;
