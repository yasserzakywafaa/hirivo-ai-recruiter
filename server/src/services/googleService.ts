import {
  DBCollectionsEnum,
  getDocumentFromDb,
  updateUserInDb,
} from "../models/mongoDb";
import {
  GoogleIntegration,
  Integrations,
  SendEmailRequest,
  SendEmailResponse,
} from "../models/types/integrations";

import CONFIG from "../config";
import END_POINTS from "../models/endpoints";
import { ObjectId } from "mongodb";
import { User } from "../models/types/user";
import axios from "axios";
import { google } from "googleapis";

export enum GoogleScopes {
  USER_INFO_PROFILE = "https://www.googleapis.com/auth/userinfo.profile",
  USER_INFO_EMAIL = "https://www.googleapis.com/auth/userinfo.email",
  OPENID = "openid",
  GMAIL_SEND = "https://www.googleapis.com/auth/gmail.send",
}

export enum GoogleAuthTypeEnum {
  LOGIN = "login",
  REGISTER = "register",
}

export interface GoogleIndexingParams {
  url: string;
  clientEmail: string;
  privateKey: string;
  propertyUrl: string;
  dryRun?: boolean;
  type?: "URL_UPDATED" | "URL_REMOVED";
}

// Initialize Google OAuth2 client
const getOAuth2Client = (callbackPath: string = END_POINTS.GOOGLE.CALLBACK) => {
  const redirectUri = `${CONFIG.SERVER_URL}${callbackPath}`;

  console.log("🔧 Google OAuth redirect URI:", redirectUri);

  return new google.auth.OAuth2(
    CONFIG.GOOGLE_OAUTH_CLIENT_ID,
    CONFIG.GOOGLE_OAUTH_CLIENT_SECRET,
    redirectUri
  );
};

// Generate Google authorization URL with required scopes
export const generateGoogleAuthUrl = (
  userId: string,
  customCallbackUrl?: string,
  withGmailScope: boolean = false,
  authType?: GoogleAuthTypeEnum,
  invitationCode?: string
): string => {
  const callbackPath = END_POINTS.GOOGLE.CALLBACK;

  const oauth2Client = getOAuth2Client(callbackPath);
  // Base scopes for user authentication
  const baseScopes = [
    GoogleScopes.USER_INFO_PROFILE,
    GoogleScopes.USER_INFO_EMAIL,
    GoogleScopes.OPENID,
  ];

  // Add Gmail scope if requested
  const scopes = withGmailScope
    ? [...baseScopes, GoogleScopes.GMAIL_SEND]
    : baseScopes;

  console.log("🔧 Google scopes:", { scopes });

  const state = authType
    ? invitationCode
      ? `${authType}|${customCallbackUrl || ""}|${invitationCode}`
      : `${authType}|${customCallbackUrl || ""}`
    : `${userId}|${customCallbackUrl || ""}|${withGmailScope}`;

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes,
    state,
  });

  console.log("🔍 Google auth URL:", authUrl);

  return authUrl;
};

// Exchange Google credential (from @react-oauth/google) for proper Google OAuth
export const exchangeGoogleCredentialForTokens = async (
  credential: string,
  userId: string
): Promise<{ needsOAuth: boolean; authUrl?: string; email?: string }> => {
  try {
    // Verify the ID token with Google to get user email
    const verifyResponse = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`
    );
    const verifyResponseData = verifyResponse.data;

    if (verifyResponseData.aud !== CONFIG.GOOGLE_OAUTH_CLIENT_ID) {
      throw new Error("Invalid Google credential");
    }

    const { email } = verifyResponseData;

    if (!email) {
      throw new Error("Unable to get user email from Google credential");
    }

    // The credential from @react-oauth/google is just an ID token, not an access token
    // We need to perform a proper OAuth flow to get Google API access tokens
    const authUrl = generateGoogleAuthUrl(userId);

    return {
      needsOAuth: true,
      authUrl,
      email,
    };
  } catch (error) {
    console.error("❌ Failed to process Google credential:", error);
    throw new Error(
      `Failed to process Google connection: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};

// Exchange authorization code for tokens
export const exchangeCodeForTokens = async (
  code: string,
  userId: string,
  requireGmailScope: boolean = true
): Promise<GoogleIntegration> => {
  const oauth2Client = getOAuth2Client();

  try {
    // Get tokens from Google
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      throw new Error("No access token received from Google");
    }

    // Set credentials to get user info
    oauth2Client.setCredentials(tokens);

    // Get user email from Google
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: userInfo } = await oauth2.userinfo.get();

    if (!userInfo.email) {
      throw new Error("Unable to get user email from Google");
    }

    // Check what scopes were actually granted
    const grantedScopes = tokens.scope?.split(" ") || [];
    const hasGmailScope = grantedScopes.includes(GoogleScopes.GMAIL_SEND);

    console.log("🔍 exchangeCodeForTokens result:", {
      email: userInfo.email,
      grantedScopes,
      hasGmailScope,
      requireGmailScope,
    });

    if (requireGmailScope && !hasGmailScope) {
      console.warn("⚠️  Gmail scope not granted by user");
      throw new Error("Gmail scope not granted by user");
    }

    console.log("✅ Google integration successful:", {
      email: userInfo.email,
      grantedScopes,
      hasGmailScope,
    });

    // Create Google integration object
    const googleIntegration: GoogleIntegration = {
      isConnected: true,
      connectedEmail: userInfo.email,
      accountName: {
        givenName: userInfo.given_name ?? "",
        familyName: userInfo.family_name ?? "",
      },
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || undefined,
      tokenExpiresAt: tokens.expiry_date
        ? new Date(tokens.expiry_date)
        : undefined,
      connectedAt: new Date(),
      lastUsedAt: new Date(),
    };

    console.log("🔧 Google integration object:", { userId, googleIntegration });

    if (userId) {
      // Update user with Google integration
      await updateUserIntegration(userId, googleIntegration);
      console.log(
        "✅ Google integration successful for user:",
        userId,
        "email:",
        userInfo.email
      );
    }

    return googleIntegration;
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
  // Use the main callback path - MUST match what was sent in generateGoogleAuthUrl
  const oauth2Client = getOAuth2Client(END_POINTS.GOOGLE.CALLBACK);

  try {
    // Get tokens from Google
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      throw new Error("No access token received from Google");
    }

    // Set credentials to get user info
    oauth2Client.setCredentials(tokens);

    // Get user info from Google
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: userInfo } = await oauth2.userinfo.get();

    if (!userInfo.email) {
      throw new Error("Unable to get user email from Google");
    }

    console.log("✅ Google auth tokens exchanged successfully:", {
      email: userInfo.email,
      name: userInfo.name,
    });

    return {
      email: userInfo.email,
      firstName: userInfo.given_name || "",
      lastName: userInfo.family_name || "",
      picture: userInfo.picture || "",
    };
  } catch (error) {
    console.error("❌ Failed to exchange code for auth tokens:", error);
    throw error;
  }
};

// Update user's Google integration in database
export const updateUserIntegration = async (
  userId: string,
  googleIntegration: GoogleIntegration
): Promise<void> => {
  try {
    // Get current user to preserve existing integrations

    const user = (await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    )) as User;

    const updatedIntegrations: Integrations = {
      ...user?.integrations,
      GMAIL: googleIntegration,
    };

    await updateUserInDb(userId, {
      integrations: updatedIntegrations,
    });
  } catch (error) {
    console.error("❌ Failed to update user Google integration:", error);
    throw new Error("Failed to save Google integration");
  }
};

// Refresh access token if needed
export const refreshGoogleTokens = async (
  user: User,
  withGmailScope: boolean = false
): Promise<string> => {
  if (!user.integrations?.GMAIL?.refreshToken) {
    throw new Error("No refresh token available");
  }

  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    refresh_token: user.integrations.GMAIL.refreshToken,
  });

  try {
    const { credentials } = await oauth2Client.refreshAccessToken();

    if (!credentials.access_token) {
      throw new Error("Failed to refresh access token");
    }

    const grantedScopes = credentials.scope?.split(" ") || [];
    const hasGmailScope = grantedScopes.includes(GoogleScopes.GMAIL_SEND);
    if (withGmailScope && hasGmailScope) {
      // Update user with new tokens
      const updatedGoogleIntegration: GoogleIntegration = {
        ...user.integrations.GMAIL,
        accessToken: credentials.access_token,
        tokenExpiresAt: credentials.expiry_date
          ? new Date(credentials.expiry_date)
          : undefined,
        lastUsedAt: new Date(),
      };

      await updateUserIntegration(
        user._id!.toString(),
        updatedGoogleIntegration
      );
    }

    return credentials.access_token;
  } catch (error) {
    console.error("❌ Failed to refresh Google tokens:", error);
    throw new Error("Failed to refresh Google tokens");
  }
};

// Get valid access token (refresh if needed)
export const getValidAccessToken = async (user: User): Promise<string> => {
  const googleIntegration = user.integrations?.GMAIL;

  if (!googleIntegration?.isConnected) {
    throw new Error("Google not connected");
  }

  if (!googleIntegration.accessToken) {
    throw new Error("No access token available");
  }

  // Check if token is expired (with 5 minute buffer)
  const now = new Date();
  const expiryWithBuffer = googleIntegration.tokenExpiresAt
    ? new Date(googleIntegration.tokenExpiresAt.getTime() - 5 * 60 * 1000)
    : null;

  if (expiryWithBuffer && now > expiryWithBuffer) {
    console.log("🔄 Google token expired, refreshing...");
    return await refreshGoogleTokens(user);
  }

  return googleIntegration.accessToken;
};

// Send email using Google API
export const sendEmailViaGoogle = async (
  user: User,
  emailRequest: SendEmailRequest
): Promise<SendEmailResponse> => {
  try {
    const accessToken = await getValidAccessToken(user);

    // Function to encode subject line for international characters
    const encodeSubject = (subject: string): string => {
      // Check if subject contains non-ASCII characters
      if (/[\u0080-\uFFFF]/.test(subject)) {
        // Encode using RFC 2047 format: =?charset?encoding?encoded-text?=
        const encoded = Buffer.from(subject, "utf-8").toString("base64");
        return `=?UTF-8?B?${encoded}?=`;
      }
      return subject;
    };

    // Create email message in RFC 2822 format
    const email = [
      `To: ${emailRequest.to}`,
      `Subject: ${encodeSubject(emailRequest.subject)}`,
      "Content-Type: text/html; charset=utf-8",
      "",
      emailRequest.html || emailRequest.text || "",
    ].join("\n");

    // Encode email in base64url format
    const encodedEmail = Buffer.from(email).toString("base64url");

    // Send via Google API
    const response = await axios.post(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        raw: encodedEmail,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Update last used timestamp
    if (user.integrations?.GMAIL) {
      const updatedGoogleIntegration: GoogleIntegration = {
        ...user.integrations.GMAIL,
        lastUsedAt: new Date(),
      };
      await updateUserIntegration(
        user._id!.toString(),
        updatedGoogleIntegration
      );
    }

    console.log("✅ Email sent successfully via Google:", response.data.id);

    return {
      success: true,
      messageId: response.data.id,
    };
  } catch (error) {
    console.error("❌ Failed to send email via Google:", error);

    let errorMessage = "Failed to send email";
    if (axios.isAxiosError(error)) {
      errorMessage = error.response?.data?.error?.message || error.message;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Disconnect Google integration
export const disconnectGoogle = async (userId: string): Promise<User> => {
  try {
    // Get current user to preserve other integrations
    const user = (await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    )) as User;

    const updatedIntegrations: Integrations = {
      ...user?.integrations,
      GMAIL: undefined,
    };

    const updatedUser = await updateUserInDb(userId, {
      integrations: updatedIntegrations,
    });

    console.log("✅ Google integration disconnected for user:", userId);

    return updatedUser as unknown as User;
  } catch (error) {
    console.error("❌ Failed to disconnect Google integration:", error);
    throw new Error("Failed to disconnect Google");
  }
};

// Google Search Console indexing function
export const handleSendIndexingRequestToGoogleSearchConsole = async ({
  url,
  clientEmail,
  privateKey,
  propertyUrl,
  dryRun = false,
  type = "URL_UPDATED",
}: GoogleIndexingParams): Promise<boolean> => {
  const decodedUrl = decodeURIComponent(url);
  try {
    // Check if Google Search Console credentials are configured
    if (!clientEmail || !privateKey || !propertyUrl) {
      console.log(
        "⚠️ Google Search Console credentials not configured, skipping indexing request"
      );
      return false;
    }

    // Create JWT client for Google Search Console API
    const auth = new google.auth.JWT(clientEmail, undefined, privateKey, [
      "https://www.googleapis.com/auth/indexing",
    ]);

    // Validate credentials
    await auth.authorize();

    // Global/ENV dry-run guard
    if (dryRun || CONFIG.IS_DEV) {
      console.log("🧪 Dry-run: would publish indexing notification", {
        url: decodedUrl,
        type,
      });
      return false;
    }

    const indexing = google.indexing({ version: "v3", auth });
    console.log(`🔍 Sending indexing request for: ${decodedUrl}`);

    const response = await indexing.urlNotifications.publish({
      requestBody: {
        url: decodedUrl,
        type,
      },
    });

    console.log(`✅ Indexing request sent successfully for ${decodedUrl}:`, {
      urlNotificationMetadata: response.data.urlNotificationMetadata,
    });

    return true;
  } catch (error) {
    console.error(
      `❌ Error sending indexing request for ${decodedUrl}:`,
      error
    );
    throw error;
  }
};
