import { getCandidateInterviewEmail } from "../services/interview/interviewEmailService";
import {
  DBCollectionsEnum,
  getDocumentFromDb,
  updateUserInDb,
} from "../models/mongoDb";
import {
  GoogleAuthTypeEnum,
  disconnectGoogle,
  exchangeCodeForAuthTokens,
  exchangeCodeForTokens,
  generateGoogleAuthUrl,
} from "../services/googleService";
import { NextFunction, Request, Response } from "express";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import { User } from "../models/types";
import { handleGoogleLoginOrRegister } from "../services/auth/auth";
import { sendInterviewLinkEmail } from "../services/emailService";
import { issueAuthSession } from "../utils/authSession";

// OAuth initiate - redirect user to Google
export const initiateGoogleAuth = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const userId = request.query.userId as string;
    const callbackUrl = request.query.callbackUrl as string;
    const withGmailScope = request.query.withGmailScope === "true";
    const authType = request.query.authType as GoogleAuthTypeEnum | undefined;
    const invitationCode = request.query.invitationCode as string | undefined;

    console.log("🔧 Google OAuth configuration:", {
      clientId: CONFIG.GOOGLE_OAUTH_CLIENT_ID,
      nodeEnv: process.env.NODE_ENV,
      clientUrl: CONFIG.URL,
    });

    const authUrl = generateGoogleAuthUrl(
      userId,
      callbackUrl,
      withGmailScope,
      authType,
      invitationCode
    );

    console.log("🔗 Redirecting to Google OAuth for user:", {
      userId,
      callbackUrl,
      withGmailScope,
      authType,
      invitationCode,
    });

    // Check if this is an AJAX request
    const isAjaxRequest =
      request.headers["x-requested-with"] === "XMLHttpRequest" ||
      request.headers["content-type"]?.includes("application/json");

    if (isAjaxRequest) {
      // Return JSON response for AJAX requests
      response.json({
        results: {
          authUrl,
        },
      });
    } else {
      // Redirect for direct browser requests
      response.redirect(authUrl);
    }
  } catch (error: any) {
    console.error("❌ Failed to initiate Google OAuth:", {
      message: error.message,
      name: error.name,
    });

    const isAjaxRequest =
      request.headers["x-requested-with"] === "XMLHttpRequest" ||
      request.headers["content-type"]?.includes("application/json");

    if (isAjaxRequest) {
      response.status(500).json({
        error: "Failed to initiate Google OAuth",
        message: error.message,
      });
    } else {
      response.redirect(
        `${CONFIG.URL}/dashboard/integrations?error=auth_failed`
      );
    }
    next({
      message: `❌ Failed to initiate Google OAuth:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

// OAuth callback - handle Google's response
export const handleGoogleCallback = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { code, state, error } = request.query;
  const stateStr = state as string;
  const authCode = code as string;

  try {
    if (error) {
      console.error("❌ Google OAuth error:", error);
      // Try to extract callback URL from state if possible, otherwise default
      const defaultRedirect = `${CONFIG.URL}/dashboard`;
      return response.redirect(`${defaultRedirect}?error=oauth_denied`);
    }

    if (!code || !state) {
      console.error("❌ Missing code or state in OAuth callback");
      return response.redirect(
        `${CONFIG.URL}/dashboard?error=missing_params`
      );
    }

    // Check if this is an AUTH flow (login/register)
    // Auth state format: authType|callbackUrl or authType|callbackUrl|invitationCode
    // Integration state format: userId|callbackUrl|withGmailScope
    const stateParts = stateStr.split("|");
    const isAuthFlow =
      stateParts[0] === GoogleAuthTypeEnum.LOGIN ||
      stateParts[0] === GoogleAuthTypeEnum.REGISTER;

    if (isAuthFlow) {
      const [authType, callbackUrl, invitationCode] = stateParts;
      console.log("🔧 Processing Google Auth Callback (Login/Register)", {
        authType,
        invitationCode,
      });
      const redirectUrl = callbackUrl || `${CONFIG.URL}/dashboard`;

      // Exchange code for tokens and get user info
      const googleUser = await exchangeCodeForAuthTokens(authCode);

      // Login or register user
      const { user, isNewUser } = await handleGoogleLoginOrRegister(
        googleUser,
        invitationCode
      );

      const accessToken = issueAuthSession(response, user as User);

      console.log("✅ Google Auth successful:", {
        email: user.email,
        isNewUser,
      });

      const separator = redirectUrl.includes("?") ? "&" : "?";
      return response.redirect(`${redirectUrl}${separator}token=${accessToken}`);
    } else {
      // Integration flow
      console.log("🔧 Processing Google Integration Callback");
      const [userId, customCallbackUrl, withGmailScope] = stateParts;
      const redirectUrl =
        customCallbackUrl || `${CONFIG.URL}/dashboard/integrations`;

      console.log("🔧 Processing OAuth callback:", { userId, withGmailScope });

      // Exchange code for tokens and save to user
      const result = await exchangeCodeForTokens(authCode, userId);

      if (result.isConnected) {
        console.log("✅ Google OAuth successful for user:", {
          userId,
          customCallbackUrl,
          withGmailScope,
        });

        const user = await getDocumentFromDb(
          new ObjectId(userId),
          DBCollectionsEnum.users
        );

        if (!user) {
          console.error("❌ User not found");
          return response.redirect(`${redirectUrl}?error=user_not_found`);
        }

        // Update User document with proper data
        const updatedUser = await updateUserInDb(userId, {
          integrations: {
            ...user.integrations,
            GMAIL: result,
          },
        });

        if (!updatedUser) {
          console.error("❌ Failed to update user document");
          return response.redirect(`${redirectUrl}?error=update_user_failed`);
        }

        console.log(
          `✅ Integration updated successfully for user: ${updatedUser?.name.givenName} ${updatedUser?.name.familyName}`
        );

        return response.redirect(
          `${redirectUrl}?gmail_connected=true&email=${result.connectedEmail}`
        );
      } else {
        console.error("❌ Failed to exchange OAuth code");
        return response.redirect(`${redirectUrl}?error=token_exchange_failed`);
      }
    }
  } catch (error: any) {
    // Determine redirect URL for error case
    const defaultRedirect = `${CONFIG.URL}/dashboard/integrations`;
    let redirectUrl = defaultRedirect;

    try {
      const stateParts = stateStr ? stateStr.split("|") : [];
      if (stateParts.length >= 2) {
        redirectUrl = stateParts[1] || defaultRedirect;
      }
    } catch (e) {
      // ignore state parsing error
    }

    if (
      error instanceof Error &&
      error.message.includes("Gmail scope not granted by user")
    ) {
      return response.redirect(`${redirectUrl}?gmail_scope_granted=false`);
    } else {
      return response.redirect(`${redirectUrl}?error=callback_failed`);
    }
  }
};

// Disconnect Google integration
export const disconnectGoogleIntegration = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const user = request.user!;
    const updatedUser = await disconnectGoogle(user._id.toString());

    console.log("✅ Google disconnected for user:", user._id.toString());

    response.status(200).json({
      message: "Google integration disconnected successfully",
      results: updatedUser,
    });
  } catch (error: any) {
    console.error("❌ Failed to disconnect Google:", error);
    response.status(500).json({
      message: "Failed to disconnect Google integration",
      error: error.message,
    });
  }
};

// Send interview link email
export const sendInterviewLinkEmailController = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const { jobApplicationId } = request.body;

    // A candidate asks for the link to their own application: sender, recipient
    // and link come from the stored application. Otherwise the signed-in
    // recruiter sends from their own Gmail.
    const fromApplication = jobApplicationId
      ? await getCandidateInterviewEmail(String(jobApplicationId))
      : null;

    if (jobApplicationId && !fromApplication) {
      return response.status(404).json({
        message: "❌ Job application not found",
      });
    }

    const user = fromApplication?.sender ?? (request.user as User | undefined);

    if (!user) {
      return response.status(401).json({ message: "Unauthorized" });
    }

    const {
      candidateName,
      candidateEmail,
      jobTitle,
      companyName,
      interviewLink,
      companyWebsite,
      interviewLanguage,
    } = fromApplication?.email ?? request.body;

    const integrationAccountName =
      !fromApplication && request.body.integrationAccountName
        ? JSON.parse(request.body.integrationAccountName)
        : undefined;

    // Validate required fields
    if (
      !candidateName ||
      !candidateEmail ||
      !jobTitle ||
      !companyName ||
      !interviewLink
    ) {
      return response.status(400).json({
        message:
          "❌ Missing required fields: candidateName, candidateEmail, jobTitle, companyName, interviewLink",
      });
    }

    // Check if Google is connected
    if (!user.integrations?.GMAIL?.isConnected) {
      return response.status(400).json({
        message:
          "❌ Google is not connected. Please connect Google account first.",
      });
    }

    const result = await sendInterviewLinkEmail(user, {
      candidateName,
      candidateEmail,
      jobTitle,
      companyName,
      interviewLink,
      companyWebsite,
      integrationAccountName,
      interviewLanguage,
    });

    if (result.success) {
      console.log(
        "✅ Interview link email sent successfully for company admin user:",
        user.name.givenName + " " + user.name.familyName
      );
      response.status(200).json({
        message: "Interview link email sent successfully",
        messageId: result.messageId,
      });
    } else {
      console.error("❌ Failed to send interview link email:", result.error);
      response.status(500).json({
        message: "Failed to send interview link email",
        error: result.error,
      });
    }
    return;
  } catch (error: any) {
    console.error("❌ Failed to send interview link email:", {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      message: "Failed to send interview link email",
      error: error.message,
    });
    return;
  }
};

const GoogleController = {
  initiateGoogleAuth,
  handleGoogleCallback,
  disconnectGoogleIntegration,
  sendInterviewLinkEmailController,
};

export default GoogleController;
