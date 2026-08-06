import { NextFunction, Request, Response } from "express";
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

    response.status(error.response.status).json({
      message: error.response.data.message,
      status: error.response.status,
      statusText: error.response.statusText,
      error: error.message,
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
