import { User, UserStatusEnum } from "../models/types";

import { ValidateResult } from "./validationResult";
import { appendDocsLink } from "../utils/stringUtils";

/**
 * Validates the User object for API usage.
 * Checks for existence, active status, API access permission, and subscription validity.
 * Returns an object indicating if validation passed, an optional error message, and a suggested status code.
 *
 * @param user The user object obtained from authentication (e.g., API key lookup).
 * @returns {ValidateResult} Object indicating validation status.
 */
export const validateUserForApi = (user: User | undefined): ValidateResult => {
  // 1. Check if user object exists and has essential IDs
  if (!user || !user._id) {
    return {
      isValid: false,
      message: appendDocsLink(
        "❌ Unauthorized: Valid API key or token required."
      ),
      statusCode: 401, // 401 Unauthorized - Authentication failed or missing
    };
  }

  // 2. Check if user account is active
  if (user.status !== UserStatusEnum.active) {
    return {
      isValid: false,
      message: appendDocsLink(
        `❌ Forbidden: User account is not active (status: ${user.status}). API access denied.`
      ),
      statusCode: 403, // 403 Forbidden - Authenticated but not permitted due to status
    };
  }

  // 3. Check if user has API access explicitly enabled via their subscription
  // This relies on the 'api.apiAccessAllowed' flag being correctly set.
  if (!user.subscription?.api?.apiAccessAllowed) {
    return {
      isValid: false,
      message: appendDocsLink(
        `❌ Forbidden: API access is not enabled for this account or "${user.subscription?.type}" subscription.`
      ),
      statusCode: 403,
    };
  }

  // 4. Check subscription validity (End date and Payment Status)
  // This remains important even if apiAccessAllowed is true, as the subscription itself must be active.
  // Step 3 ensures user.subscription exists if apiAccessAllowed is true.
  const now = new Date();
  const problematicStatuses = [
    "unpaid",
    "past_due",
    "canceled",
    "incomplete_expired",
  ]; // Added incomplete_expired based on Stripe docs

  // Check end date
  if (
    user.subscription.endDate && // Already know subscription exists from step 3
    new Date(user.subscription.endDate) < now
  ) {
    return {
      isValid: false,
      message: appendDocsLink(
        "❌ Forbidden: User subscription has expired. API access denied."
      ),
      statusCode: 403,
    };
  }

  // Check payment status - Ensure it's not in a problematic state
  if (
    user.subscription.paymentStatus &&
    problematicStatuses.includes(user.subscription.paymentStatus)
  ) {
    return {
      isValid: false,
      message: appendDocsLink(
        `❌ Forbidden: User subscription is not active (status: ${user.subscription.paymentStatus}). API access denied.`
      ),
      statusCode: 403,
    };
  }

  console.log("ℹ️  User Validation Passed ✅", {
    userId: user._id,
    userName: `${user.name.givenName} ${user.name.familyName}`,
    userEmail: user.email,
    userSubscription: user.subscription.type,
    userStatus: user.status,
  });

  return { isValid: true };
};
