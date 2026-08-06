import {
  DBCollectionsEnum,
  getDocumentFromDb,
  updateUserInDb,
} from "../models/mongoDb";
import { Integrations, OutlookIntegration } from "../models/types/integrations";

import CONFIG from "../config";
import END_POINTS from "../models/endpoints";
import { ObjectId } from "mongodb";
import { User } from "../models/types/user";
import axios from "axios";

export enum MicrosoftScopes {
  USER_READ = "User.Read",
  EMAIL = "email",
  OPENID = "openid",
  PROFILE = "profile",
  OFFLINE_ACCESS = "offline_access",
}

export enum MicrosoftAuthTypeEnum {
  LOGIN = "login",
  REGISTER = "register",
}

// Generate Microsoft authorization URL
export const generateMicrosoftAuthUrl = (
  userId: string,
  customCallbackUrl?: string,
  authType?: MicrosoftAuthTypeEnum,
  invitationCode?: string
): string => {
  const callbackPath = END_POINTS.MICROSOFT.CALLBACK;
  const redirectUri = `${CONFIG.SERVER_URL}${callbackPath}`;

  // Base scopes for user authentication
  const scopes = [
    MicrosoftScopes.USER_READ,
    MicrosoftScopes.EMAIL,
    MicrosoftScopes.OPENID,
    MicrosoftScopes.PROFILE,
    MicrosoftScopes.OFFLINE_ACCESS,
  ];

  const state = authType
    ? invitationCode
      ? `${authType}|${customCallbackUrl || ""}|${invitationCode}`
      : `${authType}|${customCallbackUrl || ""}`
    : `${userId}|${customCallbackUrl || ""}`;

  const params = new URLSearchParams({
    client_id: CONFIG.MICROSOFT_OAUTH_CLIENT_ID || "",
    response_type: "code",
    redirect_uri: redirectUri,
    response_mode: "query",
    scope: scopes.join(" "),
    state: state,
    prompt: "consent",
  });

  const authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;

  console.log("🔍 Microsoft auth URL:", authUrl);

  return authUrl;
};

// Exchange authorization code for tokens
export const exchangeCodeForTokens = async (
  code: string,
  userId: string
): Promise<OutlookIntegration> => {
  const callbackPath = END_POINTS.MICROSOFT.CALLBACK;
  const redirectUri = `${CONFIG.SERVER_URL}${callbackPath}`;

  try {
    console.log("🔧 Exchange code for tokens - redirect URI:", redirectUri);
    console.log(
      "🔧 Client ID:",
      CONFIG.MICROSOFT_OAUTH_CLIENT_ID ? "Set" : "Missing"
    );
    console.log(
      "🔧 Client Secret:",
      CONFIG.MICROSOFT_OAUTH_CLIENT_SECRET ? "Set" : "Missing"
    );

    // Exchange code for tokens
    const tokenResponse = await axios.post(
      "https://login.microsoftonline.com/common/oauth2/v2.0/token",
      new URLSearchParams({
        client_id: CONFIG.MICROSOFT_OAUTH_CLIENT_ID || "",
        client_secret: CONFIG.MICROSOFT_OAUTH_CLIENT_SECRET || "",
        code: code,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, refresh_token, expires_in, scope } =
      tokenResponse.data;

    if (!access_token) {
      throw new Error("No access token received from Microsoft");
    }

    // Get user info from Microsoft Graph API
    const userInfoResponse = await axios.get(
      "https://graph.microsoft.com/v1.0/me",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const userInfo = userInfoResponse.data;

    if (!userInfo.mail && !userInfo.userPrincipalName) {
      throw new Error("Unable to get user email from Microsoft");
    }

    const userEmail = userInfo.mail || userInfo.userPrincipalName;

    // Check what scopes were actually granted
    const grantedScopes = scope?.split(" ") || [];

    console.log("🔍 exchangeCodeForTokens result:", {
      email: userEmail,
      grantedScopes,
    });

    console.log("✅ Microsoft integration successful:", {
      email: userEmail,
      grantedScopes,
    });

    // Calculate token expiration
    const tokenExpiresAt = expires_in
      ? new Date(Date.now() + expires_in * 1000)
      : undefined;

    // Create Outlook integration object
    const outlookIntegration: OutlookIntegration = {
      isConnected: true,
      connectedEmail: userEmail,
      accountName: {
        givenName: userInfo.givenName || "",
        familyName: userInfo.surname || "",
      },
      accessToken: access_token,
      refreshToken: refresh_token || undefined,
      tokenExpiresAt: tokenExpiresAt,
      connectedAt: new Date(),
      lastUsedAt: new Date(),
    };

    console.log("🔧 Outlook integration object:", {
      userId,
      outlookIntegration,
    });

    if (userId) {
      // Update user with Outlook integration
      await updateUserIntegration(userId, outlookIntegration);
      console.log(
        "✅ Outlook integration successful for user:",
        userId,
        "email:",
        userEmail
      );
    }

    return outlookIntegration;
  } catch (error) {
    console.error("❌ Failed to exchange code for tokens:", error);
    throw error;
  }
};

// Exchange authorization code for auth tokens (Login/Register)
export const exchangeCodeForAuthTokens = async (
  code: string
): Promise<{
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
}> => {
  const callbackPath = END_POINTS.MICROSOFT.CALLBACK;
  const redirectUri = `${CONFIG.SERVER_URL}${callbackPath}`;

  try {
    console.log(
      "🔧 Exchange code for auth tokens - redirect URI:",
      redirectUri
    );
    console.log(
      "🔧 Client ID:",
      CONFIG.MICROSOFT_OAUTH_CLIENT_ID ? "Set" : "Missing"
    );
    console.log(
      "🔧 Client Secret:",
      CONFIG.MICROSOFT_OAUTH_CLIENT_SECRET ? "Set" : "Missing"
    );

    // Exchange code for tokens
    const tokenResponse = await axios.post(
      "https://login.microsoftonline.com/common/oauth2/v2.0/token",
      new URLSearchParams({
        client_id: CONFIG.MICROSOFT_OAUTH_CLIENT_ID || "",
        client_secret: CONFIG.MICROSOFT_OAUTH_CLIENT_SECRET || "",
        code: code,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token } = tokenResponse.data;

    if (!access_token) {
      throw new Error("No access token received from Microsoft");
    }

    // Get user info from Microsoft Graph API
    const userInfoResponse = await axios.get(
      "https://graph.microsoft.com/v1.0/me",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const userInfo = userInfoResponse.data;

    if (!userInfo.mail && !userInfo.userPrincipalName) {
      throw new Error("Unable to get user email from Microsoft");
    }

    const userEmail = userInfo.mail || userInfo.userPrincipalName;

    console.log("✅ Microsoft auth tokens exchanged successfully:", {
      email: userEmail,
      name: userInfo.displayName,
    });

    return {
      email: userEmail,
      firstName: userInfo.givenName || "",
      lastName: userInfo.surname || "",
      picture: userInfo.photo || "",
    };
  } catch (error: any) {
    console.error("❌ Failed to exchange code for auth tokens:", error);
    if (error.response?.data) {
      console.error("❌ Microsoft API Error:", error.response.data);
    }
    throw error;
  }
};

// Update user's Outlook integration in database
export const updateUserIntegration = async (
  userId: string,
  outlookIntegration: OutlookIntegration
): Promise<void> => {
  try {
    // Get current user to preserve existing integrations
    const user = (await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    )) as User;

    const updatedIntegrations: Integrations = {
      ...user?.integrations,
      OUTLOOK: outlookIntegration,
    };

    await updateUserInDb(userId, {
      integrations: updatedIntegrations,
    });
  } catch (error) {
    console.error("❌ Failed to update user Outlook integration:", error);
    throw new Error("Failed to save Outlook integration");
  }
};

// Refresh access token if needed
export const refreshMicrosoftTokens = async (user: User): Promise<string> => {
  if (!user.integrations?.OUTLOOK?.refreshToken) {
    throw new Error("No refresh token available");
  }

  const callbackPath = END_POINTS.MICROSOFT.CALLBACK;
  const redirectUri = `${CONFIG.SERVER_URL}${callbackPath}`;

  try {
    // Note: According to Microsoft OAuth 2.0 spec, when refreshing tokens,
    // you should NOT include the scope parameter. Microsoft automatically grants
    // the same scopes that were originally granted with the refresh token.
    // Including scope parameter can cause issues or be ignored.
    const tokenResponse = await axios.post(
      "https://login.microsoftonline.com/common/oauth2/v2.0/token",
      new URLSearchParams({
        client_id: CONFIG.MICROSOFT_OAUTH_CLIENT_ID || "",
        client_secret: CONFIG.MICROSOFT_OAUTH_CLIENT_SECRET || "",
        refresh_token: user.integrations.OUTLOOK.refreshToken,
        redirect_uri: redirectUri,
        grant_type: "refresh_token",
        // Do NOT include scope parameter - Microsoft will automatically grant same scopes
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, refresh_token, expires_in, scope } =
      tokenResponse.data;

    if (!access_token) {
      throw new Error("Failed to refresh access token");
    }

    // Check what scopes were actually granted
    const grantedScopes = scope?.split(" ") || [];

    console.log("🔍 Refreshed token scopes:", {
      grantedScopes,
    });

    // Always update user with new tokens when refreshing
    const tokenExpiresAt = expires_in
      ? new Date(Date.now() + expires_in * 1000)
      : user.integrations.OUTLOOK.tokenExpiresAt;

    const updatedOutlookIntegration: OutlookIntegration = {
      ...user.integrations.OUTLOOK,
      accessToken: access_token,
      refreshToken: refresh_token || user.integrations.OUTLOOK.refreshToken, // Keep existing refresh token if new one not provided
      tokenExpiresAt: tokenExpiresAt,
      lastUsedAt: new Date(),
    };

    await updateUserIntegration(
      user._id!.toString(),
      updatedOutlookIntegration
    );

    console.log("✅ Microsoft tokens refreshed successfully");
    console.log("🔍 Refreshed token info:", {
      tokenLength: access_token.length,
      expiresIn: expires_in,
      hasRefreshToken: !!refresh_token,
      scopes: grantedScopes,
    });

    return access_token;
  } catch (error) {
    console.error("❌ Failed to refresh Microsoft tokens:", error);
    if (axios.isAxiosError(error)) {
      console.error("❌ Refresh token error details:", {
        status: error.response?.status,
        data: error.response?.data,
      });
    }
    throw new Error("Failed to refresh Microsoft tokens");
  }
};

// Get valid access token (refresh if needed)
export const getValidAccessToken = async (user: User): Promise<string> => {
  const outlookIntegration = user.integrations?.OUTLOOK;

  if (!outlookIntegration?.isConnected) {
    throw new Error("Microsoft not connected");
  }

  if (!outlookIntegration.accessToken) {
    throw new Error("No access token available");
  }

  // Check if token is expired (with 5 minute buffer)
  const now = new Date();
  const expiryWithBuffer = outlookIntegration.tokenExpiresAt
    ? new Date(outlookIntegration.tokenExpiresAt.getTime() - 5 * 60 * 1000)
    : null;

  if (expiryWithBuffer && now > expiryWithBuffer) {
    console.log("🔄 Microsoft token expired, refreshing...");
    return await refreshMicrosoftTokens(user);
  }

  // If token doesn't have expiry date, assume it might be expired and refresh it
  if (!outlookIntegration.tokenExpiresAt) {
    console.log(
      "🔄 Microsoft token has no expiry date, refreshing to be safe..."
    );
    return await refreshMicrosoftTokens(user);
  }

  return outlookIntegration.accessToken;
};

// Disconnect Microsoft integration
export const disconnectMicrosoft = async (userId: string): Promise<User> => {
  try {
    // Get current user to preserve other integrations
    const user = (await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    )) as User;

    const updatedIntegrations: Integrations = {
      ...user?.integrations,
      OUTLOOK: undefined,
    };

    const updatedUser = await updateUserInDb(userId, {
      integrations: updatedIntegrations,
    });

    console.log("✅ Microsoft integration disconnected for user:", userId);

    return updatedUser as unknown as User;
  } catch (error) {
    console.error("❌ Failed to disconnect Microsoft integration:", error);
    throw new Error("Failed to disconnect Microsoft");
  }
};
