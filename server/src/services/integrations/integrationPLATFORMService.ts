import CONFIG from "../../config";
import { assertPublicHttpUrl, publicOnlyAxiosAgents } from "../../utils/ssrf";
import { IntegrationPLATFORM } from "../../models/types/integrations";
import { User } from "../../models/types";
import axios from "axios";
import { updateUserInDb } from "../../models/mongoDb";

export type PLATFORMPostStatus = "publish" | "draft";

export interface PublishToPLATFORM {
  credentials: {
    websiteUrl: string;
    username: string;
    password: string;
  };
  content: {
    title: string;
    content: string;
    status: PLATFORMPostStatus;
  };
}

export interface PublishToPLATFORMResponse {
  isPublished: boolean;
  link: string;
  id: string;
  status: string;
  type: PLATFORMPostStatus;
}

export const handleUpdatePLATFORMIntegration = async (
  userId: string,
  settingsToUpdate: IntegrationPLATFORM
): Promise<{ success: boolean; integration?: IntegrationPLATFORM }> => {
  const updatePayload: Record<string, any> = {};

  // Map top-level settings to dot notation paths
  if (settingsToUpdate.isIntegrated !== undefined) {
    updatePayload["integrations.PLATFORM.isIntegrated"] =
      settingsToUpdate.isIntegrated;
  }
  if (settingsToUpdate.isWebsiteValid !== undefined) {
    updatePayload["integrations.PLATFORM.isWebsiteValid"] =
      settingsToUpdate.isWebsiteValid;
  }
  if (settingsToUpdate.autoPublish !== undefined) {
    updatePayload["integrations.PLATFORM.autoPublish"] =
      settingsToUpdate.autoPublish;
  }

  if (settingsToUpdate.credentials) {
    if (settingsToUpdate.credentials.websiteUrl !== undefined) {
      updatePayload["integrations.PLATFORM.credentials.websiteUrl"] =
        settingsToUpdate.credentials.websiteUrl;
    }
    if (settingsToUpdate.credentials.username !== undefined) {
      updatePayload["integrations.PLATFORM.credentials.username"] =
        settingsToUpdate.credentials.username;
    }
    if (settingsToUpdate.credentials.password !== undefined) {
      updatePayload["integrations.PLATFORM.credentials.password"] =
        settingsToUpdate.credentials.password;
    }
  }

  // Check if there's anything to update
  if (Object.keys(updatePayload).length === 0) {
    console.warn(
      `⚠️ No PLATFORM integration settings provided to update. No database operation performed.`
    );
    return { success: true }; // Nothing to update, operation is trivially successful
  }

  try {
    const updatedUserResult = (await updateUserInDb(
      userId,
      updatePayload
    )) as User | null;

    if (!updatedUserResult) {
      throw new Error(
        "⚠️  Update seemed successful but failed to retrieve updated document."
      );
    }
    console.log(
      `✅ PLATFORM integration settings updated successfully for user ${userId}.`,
      {
        integration: updatedUserResult.integrations?.PLATFORM,
      }
    );

    return {
      success: true,
      integration: updatedUserResult.integrations?.PLATFORM,
    };
  } catch (error) {
    console.error(
      `❌ Failed to update PLATFORM integration settings for user ${userId}:`,
      error
    );
    // Rethrow a more specific error for the controller/caller
    throw new Error(`❌ Failed to update PLATFORM integration settings.`);
  }
};

export const handleTestPLATFORMSiteConnection = async (websiteUrl: string) => {
  // Only public http(s) hosts: no loopback, private, link-local or cloud metadata.
  await assertPublicHttpUrl(String(websiteUrl ?? ""));
  try {
    await axios.get(CONFIG.INTEGRATION.TEST_PLATFORM_URL(websiteUrl), {
      maxRedirects: 0,
        // Re-checks DNS at connect time (rebinding).
        ...publicOnlyAxiosAgents(),
      timeout: 10_000,
    });

    return { success: true, message: "✅ Connection successful!" };
  } catch (error) {
    throw new Error("❌ Failed to connect to PLATFORM website!", {
      cause: error,
    });
  }
};

export const handlePublishOnPLATFORMSite = async (
  params: PublishToPLATFORM
): Promise<PublishToPLATFORMResponse> => {
  const {
    credentials: { websiteUrl, username, password },
    content: { title, content, status },
  } = params;
  await assertPublicHttpUrl(String(websiteUrl ?? ""));
  console.log(`🛠️  Publishing post to "${websiteUrl}"`);

  try {
    const encodedCredentials = Buffer.from(`${username}:${password}`).toString(
      "base64"
    );

    const publishResponse = await axios.post(
      CONFIG.INTEGRATION.PUBLISH_PLATFORM_URL(websiteUrl),
      { title, content, status },
      {
        headers: {
          Authorization: `Basic ${encodedCredentials}`,
          "Content-Type": "application/json",
        },
        maxRedirects: 0,
        // Re-checks DNS at connect time (rebinding).
        ...publicOnlyAxiosAgents(),
        timeout: 20_000,
      }
    );

    console.log("✅ Data published to PLATFORM successfully!");

    return {
      isPublished: true,
      link: publishResponse.data.link,
      id: publishResponse.data.id,
      status: publishResponse.data.status,
      type: publishResponse.data.type,
    };
  } catch (error: any) {
    console.error("❌ Failed tp publish to PLATFORM!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};
