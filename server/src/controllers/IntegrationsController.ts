import { NextFunction, Request, Response } from "express";
import { UnsafeUrlError } from "../utils/ssrf";
import {
  PublishToPLATFORM,
  handlePublishOnPLATFORMSite,
  handleTestPLATFORMSiteConnection,
} from "../services/integrations/integrationPLATFORMService";

export const testPLATFORMConnection = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log("⌛︎  Testing PLATFORM Connection...", {
    request: request.path,
  });

  const { websiteUrl } = request.body;

  try {
    const connectResponse = await handleTestPLATFORMSiteConnection(websiteUrl);

    response.json(connectResponse);
  } catch (error: any) {
    if (error instanceof UnsafeUrlError) {
      response.status(400).json({ message: error.message });
      return;
    }
    next({
      message: `❌ Failed to test PLATFORM connection:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const publishToPLATFORMSite = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log("⌛︎  Publishing to PLATFORM...", {
    request: decodeURIComponent(request.path),
  });

  const { credentials, content } = request.body;
  const params: PublishToPLATFORM = {
    content,
    credentials,
  };

  try {
    const publishResponse = await handlePublishOnPLATFORMSite(params);

    response.json(publishResponse);
  } catch (error: any) {
    console.error(`❌ Failed to publish to PLATFORM website!`, {
      message: error.message,
      name: error.name,
    });

    if (error instanceof UnsafeUrlError) {
      response.status(400).json({ message: error.message });
      return;
    }
    // No upstream response (network error, timeout): don't crash on error.response.
    const status = error.response?.status ?? 502;
    response.status(status).json({
      message: error.response?.data?.message ?? "Failed to publish",
      status,
      statusText: error.response?.statusText,
    });
  }
};

const IntegrationsController = {
  PLATFORM: {
    testPLATFORMConnection,
    publishToPLATFORMSite,
  },
};

export default IntegrationsController;
