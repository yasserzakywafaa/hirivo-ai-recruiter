/// <reference path="../models/types/express.d.ts" /> // Add triple-slash reference

import { CreationSourceEnum, User } from "../models/types";
import {
  DBCollectionsEnum,
  deleteDocumentByQuery,
  getDocumentByQueryFromDb,
  getDocumentFromDb,
  getDocumentsByQueryFromDb,
  updateUserInDb,
} from "../models/mongoDb";
import {
  IntegrationPLATFORMCredentials,
  PublishToPLATFORMPayloadContent,
} from "../models/types/integrations";
import { NextFunction, Request, Response } from "express";
import {
  handlePublishOnPLATFORMSite,
  handleTestPLATFORMSiteConnection,
  handleUpdatePLATFORMIntegration,
} from "../services/integrations/integrationPLATFORMService";

import { ObjectId } from "mongodb";
import { generateApiKey } from "../utils/generateApiKey";
import { getCreatePrompt } from "../services/create/createPrompt";
import { handleCreate } from "../services/create/createService";
import { validateUserForApi } from "../validators";

export const publicApiGenerateApiKey = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  // Always the signed-in user, never an id from the request.
  const userId = String(request.user?._id ?? "");
  const user = (await getDocumentFromDb(
    new ObjectId(userId),
    DBCollectionsEnum.users
  )) as User | null;

  if (!user || !user.subscription) {
    response.status(404).json({ message: "❌ User not found" });

    return;
  }

  console.log("⌛︎  Public API => Generating API Key for user...", {
    request: decodeURIComponent(request.path),
    userId,
  });

  const apiKey = generateApiKey();

  try {
    const updatedUserData: Partial<User> = {
      ...user,
      subscription: {
        ...user.subscription,
        api: {
          apiKey,
          apiAccessAllowed: user.subscription.api?.apiAccessAllowed ?? false,
        },
      },
    };
    await updateUserInDb(userId, updatedUserData);
  } catch (error) {
    next(`❌ ${error}`);
  }

  console.log("✅ API Key Generated Successfully.", {
    request: decodeURIComponent(request.path),
    userId,
  });

  response.json({ apiKey });
};

export const publicApiDeleteApiKey = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  // Always the signed-in user, never an id from the request.
  const userId = String(request.user?._id ?? "");

  const user = await getDocumentFromDb(
    new ObjectId(userId),
    DBCollectionsEnum.users
  );

  if (!user) {
    response.status(404).json({ message: "❌ User not found" });

    return;
  }

  console.log("⌛︎  Public API => Deleting API Key for user...", {
    request: decodeURIComponent(request.path),
    userId,
  });

  try {
    const updatedUserData = {
      ...user,
      subscription: {
        ...user.subscription,
        api: {
          ...user.subscription.api,
          apiKey: "",
        },
      },
    };

    await updateUserInDb(userId, updatedUserData);
  } catch (error) {
    next(`❌ ${error}`);
  }

  console.log("✅ API Key Deleted Successfully.", {
    request: decodeURIComponent(request.path),
    userId,
  });

  response.json({ apiKeyDelete: true });
};

export const publicApiCreateData = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const dataParams = request.body.dataParams as any;
  const user = request.user;

  if (!user) {
    return response.status(401).json({
      error: "❌  Unauthorized: User not found after authentication.",
    });
  }
  console.log("⌛︎  Public API => Creating Data...", {
    request: decodeURIComponent(request.path),
    userId: user?._id,
    dataParams,
  });

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403;
    response.status(statusCode).json({ message: userValidationResult.message });

    return;
  }

  console.log("ℹ️  Public API:>>> Data Params Validation Passed ✅", {
    dataParams,
  });

  try {
    const prompt = getCreatePrompt();
    const data: any = await handleCreate(
      prompt,
      user,
      true,
      true,
      CreationSourceEnum.API // Pass API as the source
    );
    if (data) {
      // TODO: Auto Publish to External Platforms
      // // Trigger webhook n8n with new data data
      // await handleTriggerWebhookN8n({
      //   eventName: "new-data-added",
      //   endpoint: request.baseUrl + END_POINTS.WEBHOOKS.N8N.NEW_DATA_ADDED,
      //   data: {
      //     user,
      //     id: `${data?._id}`,
      //     title: `${data?.title}`,
      //     url: `${CONFIG.URL}/data/${data?.slug}`,
      //     isDev: CONFIG.IS_DEV,
      //     isProd: CONFIG.IS_PROD,
      //     creationSource: data.creationSource ?? CreationSourceEnum.API,
      //   },
      // });
    }
    response.json(data);
    return;
  } catch (error) {
    next(`❌ ${error}`);
    return;
  }
};

export const publicApiDeleteData = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const user = request.user;
  const { dataId } = request.params;

  if (!user) {
    return response.status(401).json({
      message: "❌ Unauthorized: User not found after authentication.",
    });
  }
  if (!dataId || !ObjectId.isValid(dataId)) {
    return response.status(400).json({
      message: "❌ Bad Request: Invalid or missing Data ID.",
    });
  }

  console.log("⌛︎  Public API => Attempting to Delete Data...", {
    requestPath: decodeURIComponent(request.path),
    userId: user._id,
    dataId: dataId,
  });

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403; // Default to 403 Forbidden
    return response
      .status(statusCode)
      .json({ message: userValidationResult.message });
  }

  try {
    const dataObjectId = new ObjectId(dataId);
    const deleteQuery = {
      _id: dataObjectId,
      author: user._id,
    };
    const deleteResult = await deleteDocumentByQuery(
      deleteQuery,
      DBCollectionsEnum.interviews
    );

    if (!deleteResult || deleteResult.deletedCount === 0) {
      console.warn(
        "⚠️ Public API: Data not found or user not authorized to delete.",
        {
          userId: user._id,
          dataId: dataId,
          queryAttempted: deleteQuery, // Log the query for debugging
          deletedCount: deleteResult?.deletedCount ?? "N/A",
        }
      );

      return response.status(404).json({
        message: `❌ Data not found with ID: ${dataId} or you don't have permission to delete it.`,
      });
    }

    console.log("✅ Public API: Data Deleted Successfully.", {
      userId: user._id,
      dataId: dataId,
    });

    response.status(204).send();

    return;
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during data deletion:>>> ${error.message}`,
      name: error.name,
    });

    return;
  }
};

export const publicApiGetOneData = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const user = request.user;
  const { dataId } = request.params;

  if (!user) {
    return response.status(401).json({
      message: "❌ Unauthorized: User not found after authentication.",
    });
  }
  if (!dataId || !ObjectId.isValid(dataId)) {
    return response.status(400).json({
      message: "❌ Bad Request: Invalid or missing Data ID.",
    });
  }
  console.log("⌛︎  Public API => Attempting to Get One Data...", {
    requestPath: decodeURIComponent(request.path),
    userId: user._id,
    dataId: dataId,
  });

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403;
    return response
      .status(statusCode)
      .json({ message: userValidationResult.message });
  }

  try {
    const dataObjectId = new ObjectId(dataId);
    const query = {
      _id: dataObjectId,
      author: user._id, // Crucial: Ensure the data belongs to the authenticated user
    };

    const data = (await getDocumentByQueryFromDb(
      query,
      DBCollectionsEnum.interviews
    )) as any | null;

    if (!data) {
      console.warn("⚠️ Public API: Data not found or user not authorized.", {
        userId: user._id,
        dataId: dataId,
        queryAttempted: query,
      });
      return response.status(404).json({
        message: `❌ Data not found with ID: ${dataId} or you don't have permission to view it.`,
      });
    }

    console.log("✅ Public API: Data Retrieved Successfully.", {
      userId: user._id,
      dataId: dataId,
    });

    response.json(data); // Return the found data
    return;
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during single data retrieval:>>> ${error.message}`,
      name: error.name,
    });

    return;
  }
};

export const publicApiGetAllDatas = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const user = request.user;
  if (!user) {
    return response.status(401).json({
      message: "❌ Unauthorized: User not found after authentication.",
    });
  }
  console.log("⌛︎  Public API => Attempting to Get All Datas...", {
    requestPath: decodeURIComponent(request.path),
    userId: user._id,
  });

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403;
    return response
      .status(statusCode)
      .json({ message: userValidationResult.message });
  }

  try {
    const query = {
      author: user._id, // Only get data belonging to the authenticated user
    };

    const data = (await getDocumentsByQueryFromDb(
      query,
      DBCollectionsEnum.interviews
    )) as any[];

    console.log("✅ Public API: All Data Retrieved Successfully.", {
      userId: user._id,
      count: data.length,
    });

    response.json(data);
    return;
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during all data retrieval:>>> ${error.message}`,
      name: error.name,
    });

    return;
  }
};

/**
  PLATFORM: Update Settings and Publish
 */
export const publicApiUpdatePLATFORMIntegration = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const user = request.user;
  const settings: any = request.body.settings;

  if (!user) {
    return response.status(401).json({
      message: "❌ Unauthorized: User not found after authentication.",
    });
  }
  console.log(
    "⌛︎  Public API => Attempting to Update PLATFORM Integration...",
    {
      requestPath: decodeURIComponent(request.path),
      userId: user._id,
    }
  );

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403;
    return response
      .status(statusCode)
      .json({ message: userValidationResult.message });
  }

  try {
    const updateResponse = await handleUpdatePLATFORMIntegration(
      new ObjectId(user._id).toString(),
      settings
    );

    response.json(updateResponse);
    return;
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during PLATFORM integration update:>>> ${error.message}`,
      name: error.name,
    });
    return;
  }
};

export const publicApiPublishToPLATFORM = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const user = request.user;
  const credentials: IntegrationPLATFORMCredentials = request.body.credentials;
  const content: PublishToPLATFORMPayloadContent = request.body.content;

  if (!user) {
    return response.status(401).json({
      message: "❌ Unauthorized: User not found after authentication.",
    });
  }
  console.log(
    "⌛︎  Public API => Attempting to Update PLATFORM Integration...",
    {
      requestPath: decodeURIComponent(request.path),
      userId: user._id,
    }
  );

  const userValidationResult = validateUserForApi(user);
  if (!userValidationResult.isValid) {
    const statusCode = userValidationResult.statusCode || 403;
    return response
      .status(statusCode)
      .json({ message: userValidationResult.message });
  }

  try {
    await handleTestPLATFORMSiteConnection(credentials.websiteUrl);
    console.log(
      `✅ Connection successful to PLATFORM site: ${credentials.websiteUrl}!`
    );
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during PLATFORM connection test:>>> ${error.message}`,
      name: error.name,
    });
    return;
  }

  try {
    const publishResponse = await handlePublishOnPLATFORMSite({
      credentials,
      content,
    });

    response.json(publishResponse);
    return;
  } catch (error: any) {
    next({
      message: `❌ Public API: Error during PLATFORM publish:>>> ${error.message}`,
      name: error.name,
    });
    return;
  }
};

const PublicApiController = {
  publicApiGenerateApiKey,
  publicApiDeleteApiKey,
  publicApiGetOneData,
  publicApiGetAllDatas,
  publicApiCreateData,
  publicApiDeleteData,
  // Integrations
  // // PLATFORM
  publicApiUpdatePLATFORMIntegration,
  publicApiPublishToPLATFORM,
};

export default PublicApiController;
