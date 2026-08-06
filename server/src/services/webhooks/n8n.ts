import { CreationSourceEnum, User } from "../../models/types";

import axios from "axios";

export interface WebhookN8n {
  eventName: string;
  endpoint: string;
  data: {
    id: string;
    title: string;
    url: string;
    user?: User;
    isUrlIndexed?: boolean;
    isDev: boolean;
    isProd: boolean;
    creationSource?: CreationSourceEnum;
  };
}

export const handleTriggerWebhookN8n = async (
  webhookData: WebhookN8n
): Promise<void> => {
  try {
    await axios.post(webhookData.endpoint, webhookData, {
      headers: {
        "Content-Type": "application/json",
        "X-Custom-Header": new Date().toISOString(),
      },
    });

    console.log(
      `✅ Webhook "${webhookData.eventName}" triggered successfully!`
    );
  } catch (error) {
    console.error(
      `❌  Failed to trigger n8n webhook "${webhookData.eventName}"!`,
      {
        error,
      }
    );
  }
};
