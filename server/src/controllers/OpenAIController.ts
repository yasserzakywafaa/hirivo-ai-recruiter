import { CreationSourceEnum, User } from "../models/types";
import { NextFunction, Request, Response } from "express";

import CONFIG from "../config";
import END_POINTS from "../models/endpoints";
import { getCreatePrompt } from "../services/create/createPrompt";
import { handleCreate } from "../services/create/createService";
import { handleTriggerWebhookN8n } from "../services/webhooks/n8n";

export const create = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log("⌛︎  Creating Data...", {
    request: decodeURIComponent(request.path),
  });

  const userInfo = request.body.userInfo as User;

  try {
    const prompt = getCreatePrompt();
    const created = await handleCreate(prompt, userInfo);

    if (created) {
      // Trigger webhook n8n with new data data
      await handleTriggerWebhookN8n({
        eventName: "New Data Added",
        endpoint: END_POINTS.WEBHOOKS.N8N.NEW_DATA_ADDED,
        data: {
          id: ``,
          title: ``,
          url: `${CONFIG.APP_URL}/`,
          user: userInfo,
          isDev: CONFIG.IS_DEV,
          isProd: CONFIG.IS_PROD,
          creationSource: CreationSourceEnum.GUI,
        },
      });
    }

    response.json(prompt);
  } catch (error) {
    next(`❌ ${error}`);
  }
};

const OpenAIController = {
  create,
};

export default OpenAIController;
