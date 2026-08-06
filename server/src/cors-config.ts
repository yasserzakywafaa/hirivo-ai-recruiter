import cors, { CorsOptions } from "cors";

import CONFIG from "./config";
import { Express } from "express";

export const getAllowedOrigins = (): string[] => {
  const { IS_DEV, PUBLIC_URLS_CLIENT_DEV, IS_PROD, PUBLIC_URLS_CLIENT_PROD } =
    CONFIG;
  if (IS_DEV && PUBLIC_URLS_CLIENT_DEV) {
    return PUBLIC_URLS_CLIENT_DEV.split(", ");
  }
  if (IS_PROD && PUBLIC_URLS_CLIENT_PROD) {
    return PUBLIC_URLS_CLIENT_PROD.split(", ");
  }

  return [];
};

const corsOptions: CorsOptions = {
  origin: (origin: string, callback: Function) => {
    const allowedOrigins = getAllowedOrigins();

    // In development, allow localhost origins and all subdomains
    if (CONFIG.IS_DEV) {
      if (
        !origin ||
        origin.startsWith("http://localhost:") ||
        allowedOrigins.indexOf(origin) !== -1
      ) {
        callback(null, true);
        console.log(`🔍 CORS origin: ${origin}`);
      } else {
        console.error(`❌ Not allowed by CORS: ${origin}`);
        callback(new Error("❌ Not allowed by CORS"));
      }
    } else {
      // Production behavior
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.error(`❌ Not allowed by CORS: ${origin}`);
        callback(new Error("❌ Not allowed by CORS"));
      }
    }
  },
  // origin: "*",
  exposedHeaders: ["Set-Cookie"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Custom-Header",
    "X-Requested-With",
  ],
  credentials: true, // Allow credentials (cookies, authorization headers)
  optionsSuccessStatus: 204,
  maxAge: 86400, // 24 hours
};

const handleCorsConfig = (expressApp: Express) => {
  expressApp.use(cors(corsOptions));
  expressApp.options("*", cors(corsOptions));
};

export default handleCorsConfig;
