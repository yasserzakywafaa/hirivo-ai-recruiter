import {
  DBCollectionsEnum,
  getDocumentFromDb,
  updateUserInDb,
} from "../models/mongoDb";
import {
  MicrosoftAuthTypeEnum,
  disconnectMicrosoft,
  exchangeCodeForAuthTokens,
  exchangeCodeForTokens,
  generateMicrosoftAuthUrl,
} from "../services/microsoftService";
import { NextFunction, Request, Response } from "express";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import { handleMicrosoftLoginOrRegister } from "../services/auth/auth";
import { setAuthCookie } from "./AuthController";

// OAuth initiate - redirect user to Microsoft
export const initiateMicrosoftAuth = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const userId = request.query.userId as string;
    const callbackUrl = request.query.callbackUrl as string;
    const authType = request.query.authType as
      | MicrosoftAuthTypeEnum
      | undefined;
    const invitationCode = request.query.invitationCode as string | undefined;

    console.log("🔧 Microsoft OAuth configuration:", {
      clientId: CONFIG.MICROSOFT_OAUTH_CLIENT_ID,
      nodeEnv: process.env.NODE_ENV,
      clientUrl: CONFIG.APP_URL,
    });

    const authUrl = generateMicrosoftAuthUrl(
      userId,
      callbackUrl,
      authType,
      invitationCode
    );

    console.log("🔗 Redirecting to Microsoft OAuth for user:", {
      userId,
      callbackUrl,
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
    console.error("❌ Failed to initiate Microsoft OAuth:", {
      message: error.message,
      name: error.name,
    });

    const isAjaxRequest =
      request.headers["x-requested-with"] === "XMLHttpRequest" ||
      request.headers["content-type"]?.includes("application/json");

    if (isAjaxRequest) {
      response.status(500).json({
        error: "Failed to initiate Microsoft OAuth",
        message: error.message,
      });
    } else {
      response.redirect(
        `${CONFIG.APP_URL}/dashboard/integrations?error=auth_failed`
      );
    }
    next({
      message: `❌ Failed to initiate Microsoft OAuth:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

// OAuth callback - handle Microsoft's response
export const handleMicrosoftCallback = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { code, state, error } = request.query;
  const stateStr = state as string;
  const authCode = code as string;

  try {
    if (error) {
      console.error("❌ Microsoft OAuth error:", error);
      // Try to extract callback URL from state if possible
      let redirectUrl = `${CONFIG.APP_URL}/login`;

      if (stateStr) {
        try {
          const stateParts = stateStr.split("|");
          // Auth state format: authType|callbackUrl
          // Integration state format: userId|callbackUrl
          if (stateParts.length >= 2) {
            const callbackUrl = stateParts[1];
            if (callbackUrl && callbackUrl.trim() !== "") {
              redirectUrl = callbackUrl;
            }
          }
        } catch (e) {
          console.error("Failed to parse state for redirect:", e);
        }
      }

      return response.redirect(
        `${redirectUrl}?error=oauth_denied&provider=Microsoft`
      );
    }

    if (!code || !state) {
      console.error("❌ Missing code or state in OAuth callback");
      // Try to extract callback URL from state if possible
      let redirectUrl = `${CONFIG.APP_URL}/login`;

      if (stateStr) {
        try {
          const stateParts = stateStr.split("|");
          if (stateParts.length >= 2) {
            const callbackUrl = stateParts[1];
            if (callbackUrl && callbackUrl.trim() !== "") {
              redirectUrl = callbackUrl;
            }
          }
        } catch (e) {
          console.error("Failed to parse state for redirect:", e);
        }
      }

      return response.redirect(
        `${redirectUrl}?error=missing_params&provider=Microsoft`
      );
    }

    // Check if this is an AUTH flow (login/register)
    // Auth state format: authType|callbackUrl or authType|callbackUrl|invitationCode
    // Integration state format: userId|callbackUrl
    const stateParts = stateStr.split("|");
    const isAuthFlow =
      stateParts[0] === MicrosoftAuthTypeEnum.LOGIN ||
      stateParts[0] === MicrosoftAuthTypeEnum.REGISTER;

    if (isAuthFlow) {
      const [authType, callbackUrl, invitationCode] = stateParts;
      console.log("🔧 Processing Microsoft Auth Callback (Login/Register)", {
        authType,
        invitationCode,
      });
      const redirectUrl = callbackUrl || `${CONFIG.APP_URL}/dashboard`;

      // Exchange code for tokens and get user info
      const microsoftUser = await exchangeCodeForAuthTokens(authCode);

      // Login or register user
      const { token, user, isNewUser } = await handleMicrosoftLoginOrRegister(
        microsoftUser,
        invitationCode
      );

      // Set auth cookie
      const maxAge = 7 * 24 * 60 * 60; // 7 days
      setAuthCookie(request, response, token, maxAge);

      console.log("✅ Microsoft Auth successful:", {
        email: user.email,
        isNewUser,
      });

      const separator = redirectUrl.includes("?") ? "&" : "?";
      // Redirect with token
      return response.redirect(`${redirectUrl}${separator}token=${token}`);
    } else {
      // Integration flow
      console.log("🔧 Processing Microsoft Integration Callback");
      const [userId, customCallbackUrl] = stateParts;
      const redirectUrl =
        customCallbackUrl || `${CONFIG.APP_URL}/dashboard/integrations`;

      console.log("🔧 Processing OAuth callback:", { userId });

      // Exchange code for tokens and save to user
      const result = await exchangeCodeForTokens(authCode, userId);

      if (result.isConnected) {
        console.log("✅ Microsoft OAuth successful for user:", {
          userId,
          customCallbackUrl,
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
            OUTLOOK: result,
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
          `${redirectUrl}?outlook_connected=true&email=${result.connectedEmail}`
        );
      } else {
        console.error("❌ Failed to exchange OAuth code");
        return response.redirect(`${redirectUrl}?error=token_exchange_failed`);
      }
    }
  } catch (error: any) {
    // Determine redirect URL for error case
    const defaultRedirect = `${CONFIG.APP_URL}/dashboard/integrations`;
    let redirectUrl = defaultRedirect;

    try {
      const stateParts = stateStr ? stateStr.split("|") : [];
      if (stateParts.length >= 2) {
        redirectUrl = stateParts[1] || defaultRedirect;
      }
    } catch (e) {
      // ignore state parsing error
    }

    // Determine if this was a login/register flow or integration flow
    const stateParts = stateStr ? stateStr.split("|") : [];
    const isAuthFlow =
      stateParts[0] === MicrosoftAuthTypeEnum.LOGIN ||
      stateParts[0] === MicrosoftAuthTypeEnum.REGISTER;

    const redirectWithProvider = isAuthFlow
      ? `${redirectUrl}?error=callback_failed&provider=Microsoft`
      : `${redirectUrl}?error=callback_failed`;

    return response.redirect(redirectWithProvider);
  }
};

// Disconnect Microsoft integration
export const disconnectMicrosoftIntegration = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const user = request.user!;
    const updatedUser = await disconnectMicrosoft(user._id.toString());

    console.log("✅ Microsoft disconnected for user:", user._id.toString());

    response.status(200).json({
      message: "Microsoft integration disconnected successfully",
      results: updatedUser,
    });
  } catch (error: any) {
    console.error("❌ Failed to disconnect Microsoft:", error);
    response.status(500).json({
      message: "Failed to disconnect Microsoft integration",
      error: error.message,
    });
  }
};

const MicrosoftController = {
  initiateMicrosoftAuth,
  handleMicrosoftCallback,
  disconnectMicrosoftIntegration,
};

export default MicrosoftController;
