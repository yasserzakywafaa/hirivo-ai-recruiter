import {
  DBCollectionsEnum,
  getDocumentFromDb,
  getDocumentsByQueryFromDb,
} from "../../models/mongoDb";
import { User, UserRoleEnum } from "../../models/types/user";

import { ObjectId } from "mongodb";
import { SessionInterview } from "./interviewService";
import { consumeMinutes } from "../minutesConsumptionService";

/**
 * Find the company admin user for a given company
 */
export const findCompanyAdminUser = async (
  companyId: string
): Promise<User | null> => {
  try {
    const users = await getDocumentsByQueryFromDb<User>(
      {
        companyId: companyId,
        roles: { $in: [UserRoleEnum.company_admin] },
        // role: UserRoleEnum.company_admin,
      },
      DBCollectionsEnum.users
    );

    if (users.length === 0) {
      console.warn(`⚠️  No company admin found for company ${companyId}`);
      return null;
    }

    // Return the first company admin (there should typically be only one)
    return users[0];
  } catch (error) {
    console.error(
      `❌ Error finding company admin for company ${companyId}:`,
      error
    );
    throw error;
  }
};

/**
 * Update user's minutesCounter with the interview duration
 */
export const updateUserMinutesCounter = async (
  userId: string,
  durationMinutes: number
): Promise<User | null> => {
  try {
    console.log(
      `💰 Updating minutes counter for user ${userId}: +${durationMinutes} minutes`
    );

    const existingUser = await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    );

    if (!existingUser) {
      console.error(`❌ User ${userId} not found`);
      return null;
    }

    // Use the new consumption service
    const consumptionResult = await consumeMinutes(
      userId,
      durationMinutes,
      existingUser as User
    );

    if (!consumptionResult.success) {
      console.error(`❌ Failed to consume minutes: ${consumptionResult.error}`);
      return null;
    }

    console.log(`✅ Minutes consumed successfully:`, {
      totalConsumed: durationMinutes,
      fromSubscription: consumptionResult.consumedFromSubscription,
      fromTopups: consumptionResult.consumedFromTopups,
      remainingSubscription: consumptionResult.remainingSubscriptionMinutes,
      remainingTopups: consumptionResult.remainingTopupMinutes,
    });

    // Get updated user data
    const updatedUser = (await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    )) as User | null;

    console.log(
      `✅ Updated user ${userId} minutes counter: ${updatedUser?.minutesCounter} minutes`
    );

    return updatedUser;
  } catch (error) {
    console.error(
      `❌ Error updating user minutes counter for ${userId}:`,
      error
    );
    throw error;
  }
};

/**
 * Process billing for completed interview
 * This should be called after the interview duration is calculated
 */
export const processInterviewBilling = async (
  interviewId: string,
  durationMinutes: number
): Promise<{
  success: boolean;
  companyAdminUser?: User;
  updatedMinutesCounter?: number;
  error?: string;
}> => {
  try {
    console.log(
      `💳 Processing billing for interview ${interviewId} (${durationMinutes} minutes)`
    );

    // Get the interview to find company information
    const interview = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!interview) {
      const errorMessage = `Interview ${interviewId} not found`;
      console.error(`❌ ${errorMessage}`);
      return { success: false, error: errorMessage };
    }

    if (!interview.companyId) {
      const errorMessage = `Interview ${interviewId} has no company ID`;
      console.error(`❌ ${errorMessage}`);
      return { success: false, error: errorMessage };
    }

    // Find the company admin user
    const companyAdminUser = await findCompanyAdminUser(interview.companyId);
    if (!companyAdminUser) {
      const errorMessage = `No company admin found for company ${interview.companyId}`;
      console.error(`❌ ${errorMessage}`);
      return { success: false, error: errorMessage };
    }

    // Update the company admin's minutes counter
    const updatedUser = await updateUserMinutesCounter(
      companyAdminUser._id!.toString(),
      durationMinutes
    );

    if (!updatedUser) {
      const errorMessage = `Failed to update minutes counter for user ${companyAdminUser._id}`;
      console.error(`❌ ${errorMessage}`);
      return { success: false, error: errorMessage };
    }

    console.log(
      `🎉 Billing processed successfully for interview ${interviewId}`
    );
    console.log(`   Company: ${interview.companyId}`);
    console.log(`   Company Admin: ${companyAdminUser.email}`);
    console.log(`   Duration: ${durationMinutes} minutes`);
    console.log(`   New Total: ${updatedUser.minutesCounter} minutes`);

    return {
      success: true,
      companyAdminUser: updatedUser,
      updatedMinutesCounter: updatedUser.minutesCounter,
    };
  } catch (error) {
    const errorMessage = `Error processing billing for interview ${interviewId}: ${error}`;
    console.error(`❌ ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
};

/**
 * Process billing for interview with retry logic
 * This handles cases where the webhook might be delayed
 */
export const processInterviewBillingWithRetry = async (
  interviewId: string,
  maxRetries: number = 10,
  retryDelayMs: number = 5000
): Promise<{
  success: boolean;
  companyAdminUser?: User;
  updatedMinutesCounter?: number;
  error?: string;
  retriesUsed?: number;
}> => {
  let lastError: string | undefined;
  let retriesUsed = 0;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `🔄 Billing attempt ${attempt}/${maxRetries} for interview ${interviewId}`
      );

      // Get the interview to check if duration is available
      const interview = (await getDocumentFromDb(
        new ObjectId(interviewId),
        DBCollectionsEnum.interviews
      )) as SessionInterview | null;

      if (!interview) {
        const error = `Interview ${interviewId} not found`;
        console.error(`❌ ${error}`);
        return { success: false, error, retriesUsed };
      }

      // Check if duration is available
      const durationMinutes =
        interview.videoInterview.conversation.durationMinutes;
      if (!durationMinutes || durationMinutes <= 0) {
        if (attempt < maxRetries) {
          lastError = `Duration not yet available for interview ${interviewId} (attempt ${attempt})`;
          console.log(`⏳ ${lastError}, retrying in ${retryDelayMs}ms...`);
          retriesUsed = attempt;
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
          continue;
        } else {
          const error = `Duration not available for interview ${interviewId} after ${maxRetries} attempts`;
          console.error(`❌ ${error}`);
          return { success: false, error, retriesUsed };
        }
      }

      // Process billing with available duration
      const result = await processInterviewBilling(
        interviewId,
        durationMinutes
      );
      return { ...result, retriesUsed };
    } catch (error) {
      lastError = `Attempt ${attempt} failed: ${error}`;
      console.error(`❌ ${lastError}`);

      if (attempt < maxRetries) {
        console.log(`⏳ Retrying in ${retryDelayMs}ms...`);
        retriesUsed = attempt;
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }

  return {
    success: false,
    error: `All ${maxRetries} billing attempts failed. Last error: ${lastError}`,
    retriesUsed,
  };
};
