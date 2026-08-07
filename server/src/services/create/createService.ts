import { AdminUser, adminUser } from "../../shared/mockedData/AdminUser";
import {
  CreationSourceEnum,
  User,
  UserRoleEnum,
  UserStatusEnum,
} from "../../models/types";
import {
  DBCollectionsEnum,
  getDocumentFromDb,
  saveToDb,
} from "../../models/mongoDb";

import CONFIG from "../../config";
import { ObjectId } from "mongodb";
import { handleOpenRouterAIRequest } from "../../utils/openRouterClient";
import getUserType from "../../utils/getUserType";
import { updateDocument } from "../../models/mongoDb/crudOperations";

export const handleCreateRequest = async (
  prompt: string
): Promise<string | null> => {
  const maxPromptTokens = 4000; // GPT-4 token limit

  try {
    console.log("🛠️  Sending Request to AI to Create  🛠️");

    const createRequest = await handleOpenRouterAIRequest(
      CONFIG.OPENROUTER_DEFAULT_MODEL_NAME ||
        CONFIG.OPENAI_MODEL_NAME ||
        "openai/gpt-4o",
      [
        {
          role: "system",
          content: ``,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      {
        max_tokens: maxPromptTokens,
        response_format: {
          type: "json_object",
        },
      }
    );

    const finishReason = createRequest.choices[0].finish_reason;
    const response = createRequest.choices[0].message.content;

    // Request Finish Reason
    if (finishReason !== "stop") {
      console.warn(
        "⚠️  Incomplete response from OpenAI API. finish_reason:",
        createRequest.choices[0].finish_reason
      );
    }

    if (response) {
      return response;
    } else {
      throw new Error("❌  No Response from AI model!");
    }
  } catch (error) {
    throw new Error("❌  Create a data request failed!", { cause: error });
  }
};

export const handleCreate = async (
  prompt: string,
  userInfo: User | AdminUser,
  saveNewDataToDb: boolean = true,
  createdByAdmin: boolean = false,
  creationSource?: CreationSourceEnum
): Promise<{} | undefined> => {
  const user = !createdByAdmin
    ? ((await getDocumentFromDb(
        new ObjectId(userInfo._id),
        DBCollectionsEnum.users
      )) as User)
    : adminUser;

  if (user && !user._id) throw new Error("🚫 Invalid user id!");

  const {
    isFreeUser,
    isBasicUser,
    isStandardUser,
    isGrowthUser,
    isEnterpriseUser,
  } = getUserType(user);

  const getUserLimits = (): number => {
    switch (true) {
      case isFreeUser:
        return CONFIG.MAX_MINUTES_LIMIT_FREE;

      case isBasicUser:
        return CONFIG.MAX_MINUTES_LIMIT_BASIC;

      case isStandardUser:
        return CONFIG.MAX_MINUTES_LIMIT_STANDARD;

      case isGrowthUser:
        return CONFIG.MAX_MINUTES_LIMIT_GROWTH;

      case isEnterpriseUser:
        return CONFIG.MAX_MINUTES_LIMIT_ENTERPRISE;
    }

    return CONFIG.MAX_MINUTES_LIMIT_FREE;
  };
  const maxLimits = getUserLimits();

  // User Validation
  if (
    !user.roles.includes(UserRoleEnum.admin) &&
    user.subscription &&
    user.minutesCounter >= user.subscription.maxAllowed
  ) {
    throw new Error(
      `🚫 You have consumed your maximum credit of ${user.subscription?.maxAllowed} datas`
    );
  }
  if (user.status !== UserStatusEnum.active) {
    throw new Error(
      "🚫 Your account is not active and not allowed to create datas!"
    );
  }

  // Data Sanitization
  try {
    console.log("✅ Data Created Successfully", {
      MODEL_NAME: CONFIG.OPENAI_MODEL_NAME,
    });

    const updatedDataData = {
      _id: saveNewDataToDb ? ("id" as unknown as ObjectId) : undefined,
      maxLimits,
      createdAt: new Date(),
    };

    return updatedDataData;
  } catch (error) {
    throw new Error(`❌ Failed to create a data!`, {
      cause: error,
    });
  }
};

export const saveSingleDataToDb = async (
  data: any,
  user: User,
  creationSource: "api" | "gui"
): Promise<string> => {
  let dataId: ObjectId;

  if (!data) {
    throw new Error("❌ Invalid Data");
  }

  try {
    // Save data to MongoDB Atlas
    dataId = (await saveToDb(data)) as any;
  } catch (error) {
    throw new Error("❌ Failed to save the created data to Db", {
      cause: error,
    });
  }

  // Update User with data
  if (dataId && user._id) {
    try {
      const userUpdatePayload: Partial<User> = {
        minutesCounter: (user.minutesCounter ?? 0) + 1,
      };

      const updatedUser = (await updateDocument<User>(
        user._id.toString(),
        userUpdatePayload,
        DBCollectionsEnum.users
      )) as User;

      console.log(`✅ User updated with new dataId:>>>`, {
        dataId,
        userCounter: updatedUser.minutesCounter,
      });
    } catch (error) {
      throw new Error("❌ Failed to the user info to Db", {
        cause: error,
      });
    }
  }

  return dataId.id.toString();
};
