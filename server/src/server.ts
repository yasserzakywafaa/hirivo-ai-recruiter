import { closeDatabase, databaseInit } from "./models/mongoDb";
import { apiGuard } from "./middleware/apiGuards";
import express, { NextFunction, Request, Response } from "express";

import CONFIG from "./config";
import adminRoutes from "./routes/adminRoutes";
import authRoutes from "./routes/authRoutes";
import candidatesRoutes from "./routes/candidatesRoutes";
import companiesRoutes from "./routes/companiesRoutes";
import compression from "compression";
import { configureSecurity } from "./security";
import contactRoutes from "./routes/contactRoutes";
import cookieParser from "cookie-parser";
import { globalLimiter } from "./middleware/rateLimiter";
import googleRoutes from "./routes/googleRoutes";
import handleCorsConfig from "./cors-config";
// import { handleSendIndexingRequestToGoogleSearchConsole } from "./services/googleService";
import integrationRoutes from "./routes/integrationsRoutes";
import interviewRoutes from "./routes/interviewRoutes";
import jobsRoutes from "./routes/jobsRoutes";
import microsoftRoutes from "./routes/microsoftRoutes";
import openaiRoutes from "./routes/openaiRoutes";
import paymentWebhooksRouter from "./routes/paymentsWebhooksRoutes";
import paymentsRoutes from "./routes/paymentsRoutes";
import publicApiRoutes from "./routes/publicApiRoutes";
import testRoutes from "./routes/testRoutes";

const expressApp = express();

const getPort = (): string | undefined => {
  if (process.env.PORT) return process.env.PORT;

  switch (true) {
    case CONFIG.IS_DEV:
      return CONFIG.DEV_PORT;
    case CONFIG.IS_PROD:
      return CONFIG.PROD_PORT;
    default:
      return "3001";
  }
};
const PORT = getPort();

// Security middleware
configureSecurity(expressApp);

// CORS configuration
handleCorsConfig(expressApp);

// Place here because Stripe gateway need the request raw body
// which is manipulated but the "express.json()" middleware
expressApp.use(paymentWebhooksRouter);

// Security middleware
expressApp.disable("x-powered-by");
expressApp.use(cookieParser());

// Middleware
expressApp.use(express.json());
expressApp.use(compression());
expressApp.use(express.urlencoded({ extended: true }));
// Trusts the first proxy in the X-Forwarded-For header
expressApp.set("trust proxy", 1);

// Apply the global rate limiter
expressApp.use(globalLimiter);

// Mount API routes
// Auth / role guards for whole route prefixes (candidates, admin, openai, integrations).
expressApp.use(apiGuard);

expressApp.use(testRoutes);
expressApp.use(interviewRoutes);
expressApp.use(jobsRoutes);
expressApp.use(companiesRoutes);
expressApp.use(openaiRoutes);
expressApp.use(contactRoutes);
expressApp.use(authRoutes);
expressApp.use(paymentsRoutes);
expressApp.use(integrationRoutes);
expressApp.use(publicApiRoutes);
expressApp.use(candidatesRoutes);
expressApp.use(googleRoutes);
expressApp.use(microsoftRoutes);
expressApp.use(adminRoutes);

// 404 Handler
expressApp.use((req: Request, res: Response) => {
  res.status(404).json({ error: "🙁 Endpoint not found" });
});

// Central error handler
expressApp.use(
  (error: Error, request: Request, response: Response, next: NextFunction) => {
    // Safe error logging to prevent circular reference crashes
    console.error(`🔥 🙉 Server Error:>>>`, {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      message: error.message,
      stack: CONFIG.IS_DEV ? error.stack : undefined,
    });
  }
);

const startServer = async () => {
  try {
    // Await MongoDB database connection initialization
    await databaseInit();

    // // Request indexing to Google Search Console to all the given URLS in the following array of strings
    // const urls = [];
    // console.log(
    //   `🔍 Sending indexing request to Google Search Console for ${urls.length} URLs:>>>`
    // );
    // for (const url of urls) {
    //   await handleSendIndexingRequestToGoogleSearchConsole({
    //     url,
    //     clientEmail: CONFIG.HOST_GOOGLE_CLOUD_CLIENT_EMAIL || "",
    //     privateKey: CONFIG.HOST_GOOGLE_CLOUD_PRIVATE_KEY || "",
    //     propertyUrl: CONFIG.URL || "",
    //   });
    // }

    const server = expressApp.listen(PORT, (): void => {
      console.log("🎯 Server running on:>>>", {
        PORT,
        ENVIRONMENT: CONFIG.NODE_ENV,
        SERVER_URL: CONFIG.SERVER_URL,
        URL: CONFIG.URL,
      });
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}, shutting down...`);
      server.close(async () => {
        // Add any cleanup tasks here
        await closeDatabase();
        console.log("🚪 HTTP server closed!");
        process.exit(0);
      });
    };

    // Handle graceful shutdown
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("🤓  Server startup error:", error);
  }
};

startServer(); // Call the async function to start the server

module.exports = expressApp;
