import { CookieOptions, NextFunction, Request, Response } from "express";
import {
  DBCollectionsEnum,
  getDocumentByFieldFromDb,
  getDocumentFromDb,
  saveUserDataToDb,
} from "../models/mongoDb";
import {
  User,
  UserRoleEnum,
  UserStatusEnum,
  getInitialUserData,
} from "../models/types/user";
import {
  handleChangePassword,
  handleCheckUserExists,
  handleLoginUser,
  handleRefreshToken,
  handleRegisterUser,
  handleUpdateUserInfo,
  handleUploadUserProfilePicture,
  handleVerifyToken,
} from "../services/auth/auth";
import jwt, { JwtPayload } from "jsonwebtoken";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import axios from "axios";

// Helper function to set authentication cookie properly
export const setAuthCookie = (
  request: Request,
  response: Response,
  token: string,
  maxAge: number
) => {
  const cookieOptions: CookieOptions = {
    httpOnly: true,
    path: "/",
    maxAge: maxAge * 1000, // Express maxAge is in milliseconds
  };

  const origin = request.headers.origin || "";
  const host = request.headers.host || "";

  if (CONFIG.IS_PROD) {
    cookieOptions.secure = true;
    cookieOptions.domain = `.${CONFIG.DOMAIN_FOR_COOKIE}`;
    cookieOptions.sameSite = "strict";
  } else if (CONFIG.IS_DEV) {
    cookieOptions.secure = true;
    const isLocalhostToDev =
      origin.includes("localhost") && host.includes(CONFIG.DOMAIN_FOR_COOKIE);
    if (isLocalhostToDev) {
      // When FE is on localhost and BE is on dev server, we need SameSite=None
      // The cookie will be scoped to the BE domain (e.g., api-dev.hirivo.yasserzaky.com)
      cookieOptions.sameSite = "none";
    } else {
      // For requests between dev subdomains (e.g., dev-app to api-dev)
      // or localhost to localhost in a dev setup.
      cookieOptions.domain = host.includes("localhost")
        ? "localhost"
        : `.${CONFIG.DOMAIN_FOR_COOKIE}`;
      cookieOptions.sameSite = "strict";
    }
  } else {
    // For local-only development (not connecting to dev server)
    cookieOptions.sameSite = "strict";
    cookieOptions.domain = "localhost";
  }

  console.log("🍪 Setting auth cookie:", {
    options: cookieOptions,
    isProd: CONFIG.IS_PROD,
    isDev: CONFIG.IS_DEV,
    origin,
    host,
  });

  response.cookie("token", token, cookieOptions);
};

export const authByGoogle = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { idToken } = request.body;
  if (!idToken) {
    response.status(400).json({ message: "❌ 'idToken' is required!" });
    return;
  }

  try {
    // Verify the ID token with Google
    const verifyResponse = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
    );
    const verifyResponseData: JwtPayload = verifyResponse.data;
    if (verifyResponseData.aud !== CONFIG.GOOGLE_OAUTH_CLIENT_ID) {
      response.status(401).json({ message: "❌ Unauthorized!" });
      return;
    }

    const {
      sub: userId,
      email,
      given_name: givenName,
      family_name: familyName,
      picture,
    } = verifyResponseData;

    if (!userId) {
      throw new Error(
        "❌ Google Oauth Verify response didn't have sub: userId! ❌"
      );
    }

    let user: User = {
      ...getInitialUserData(),
      userId,
      email,
      picture,
      name: { givenName, familyName },
      status: UserStatusEnum.active,
      roles: [UserRoleEnum.user],
    };

    try {
      // Check if the user exists
      const userDocument = await getDocumentByFieldFromDb(
        "userId",
        userId,
        DBCollectionsEnum.users
      );
      if (!userDocument) {
        // If user doesn't exist, create a new user record
        const newUserId = await saveUserDataToDb(user);
        user = {
          ...user,
          _id: newUserId,
        };
      } else {
        user = userDocument as User;
      }
    } catch (error: any) {
      console.error("❌ Failed to save new user to DB!", {
        errorMessage: error.message,
        errorName: error.name,
      });
    }

    // Generate a JWT for the session
    const token = jwt.sign(user, CONFIG.JWT_SECRET!, {
      expiresIn: "1h",
    });
    console.log("ℹ️  authByGoogle", {
      userName: `${user.name.givenName} ${user.name.familyName}`,
      userEmail: user.email,
      user,
    });

    const isProd = process.env.NODE_ENV === "production";
    const maxAge = 3 * 24 * 60 * 60;
    const cookieParts = [
      `token=${token}`,
      "HttpOnly",
      "SameSite=Strict",
      "Path=/",
      `Max-Age=${maxAge}`,
    ];
    if (isProd) {
      cookieParts.push("Secure");
      cookieParts.push(
        `Domain=${process.env.COOKIE_DOMAIN || "hirivo.yasserzaky.com"}`
      );
    }
    response.setHeader("Set-Cookie", [cookieParts.join("; ")]);

    response.status(200).json({ token, user });
  } catch (error: any) {
    next({
      message: `❌ Failed to authenticate with Google:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getUserInfo = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log("⌛︎ Getting User Info...", {
    request: decodeURIComponent(request.path),
  });

  const user_id = request.query._id as string;
  if (!user_id) {
    response.status(400).json({ message: "❌ 'userId' is required!" });
    return;
  }

  try {
    const userDocument = (await getDocumentFromDb(
      new ObjectId(user_id),
      DBCollectionsEnum.users
    )) as User;
    console.log("✅ UserInfo", {
      user_id,
      userEmail: userDocument.email,
      userName: `${userDocument.name.givenName} ${userDocument.name.familyName}`,
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = userDocument;

    response.status(200).json(userWithoutPassword);
  } catch (error) {
    response
      .status(500)
      .json({ message: "❌ Failed to get user information!" });
  }
};

export const updateUserInfo = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { userId } = request.params;
  const { pictureOperation, givenName, familyName, ...updateData } =
    request.body;

  // Reconstruct name object if name fields are provided
  if (givenName || familyName) {
    updateData.name = {
      givenName: givenName || "",
      familyName: familyName || "",
    };
  }

  try {
    let shouldUpdatePicture = false;
    let pictureUrl: string | null | undefined;

    // Handle profile picture upload if file is provided
    const files = request.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;
    const pictureFile = files?.[CONFIG.REQUEST_FILE_NAME]?.[0];

    if (pictureOperation === "update" && pictureFile) {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(pictureFile.mimetype)) {
        response.status(400).json({
          message:
            "❌ Invalid file type. Please upload JPEG, PNG, GIF, or WebP images only.",
        });
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (pictureFile.size > maxSize) {
        response.status(400).json({
          message: "❌ File size too large. Maximum size is 5MB.",
        });
        return;
      }

      // Upload profile picture and get URL
      pictureUrl = await handleUploadUserProfilePicture(userId, pictureFile);
      shouldUpdatePicture = true;
    } else if (pictureOperation === "remove") {
      pictureUrl = null;
      shouldUpdatePicture = true;
    }

    const finalUpdateData = shouldUpdatePicture
      ? { ...updateData, picture: pictureUrl }
      : updateData;

    const { user } = await handleUpdateUserInfo({
      userId,
      userInfoToUpdate: finalUpdateData,
    });

    response.status(200).json({
      message: "✅ User information updated successfully",
      results: user,
    });
  } catch (error: any) {
    console.error("❌ Failed to update user information:", error);
    response.status(400).json({
      message: "❌ Failed to update user information",
      error: error.message,
    });
  }
};

export const register = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const {
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    invitationCode,
  } = request.body;

  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    response.status(400).json({ message: "❌ All fields are required!" });
    return;
  }

  try {
    const maxAge = 3 * 24 * 60 * 60;
    const { isAuthenticated, token, user } = await handleRegisterUser({
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      invitationCode,
    });

    if (token) {
      setAuthCookie(request, response, token, maxAge);
    }

    response.status(201).json({ isAuthenticated, token, user });
  } catch (error: any) {
    if (error instanceof Error) {
      response.status(400).json({ message: error.message });
    } else {
      next({
        message: `❌ Registration failed:>>> ${error.message}`,
        name: error.name,
      });
    }
  }
};

export const login = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { email, password } = request.body;

  if (!email || !password) {
    response
      .status(400)
      .json({ message: "❌ Email and password are required!" });
    return;
  }

  try {
    const { isAuthenticated, token, user } = await handleLoginUser({
      email,
      password,
    });
    const maxAge = 7 * 24 * 60 * 60; // 7 days

    if (token) {
      setAuthCookie(request, response, token, maxAge);
    }

    console.log("🍪 Login successful", {
      isAuthenticated,
      // token,
      userName: `${user.name.givenName} ${user.name.familyName}`,
      userEmail: user.email,
    });

    response.status(200).json({ isAuthenticated, token, user });
  } catch (error: any) {
    if (error instanceof Error) {
      // Check if it's a blocked user error
      if (error.message.includes("blocked")) {
        response.status(403).json({ message: error.message });
      } else {
        response.status(401).json({ message: error.message });
      }
    } else {
      next({
        message: `❌ Login failed:>>> ${error.message}`,
        name: error.name,
      });
    }
  }
};

export const logout = async (request: Request, response: Response) => {
  try {
    console.log("🍪 Logged out successfully");

    // Clear the token cookie
    response
      .clearCookie("token", {
        path: "/",
        httpOnly: true,
        sameSite: "strict" as const,
      })
      .status(200)
      .json({ message: "🍪 Logged out successfully" });
  } catch (error: any) {
    console.error("❌ Logout error:", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ message: "❌ Error during logout" });
  }
};

export const verifyToken = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const token = request.cookies.token;

  if (!token) {
    response.status(401).json({ message: "❌ No token provided" });
    return;
  }

  try {
    const { token: verifiedToken, message } = await handleVerifyToken(token);

    if (!verifiedToken) {
      response.status(401).json({ message });
      return;
    }

    response.status(200).json({ message });
  } catch (error: any) {
    response.status(401).json({
      message: "❌ Invalid token",
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const refreshToken = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const token = request.cookies.token;

  console.log("ℹ️  refreshToken", { token });

  if (!token) {
    response.status(401).json({ message: "❌ No token provided" });
    return;
  }

  try {
    const result = await handleRefreshToken(token);
    if (result.token) {
      // Set new token in cookies
      setAuthCookie(request, response, result.token, 7 * 24 * 60 * 60);

      response.status(200).json({ message: "🍪 Token refreshed successfully" });

      return response.status(200).json({ token: result.token });
    } else {
      return response.status(401).json({ message: result.message });
    }
  } catch (error) {
    return response.status(401).json({ message: "❌ Token refresh failed" });
  }
};

export const changePassword = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { userId } = request.params;
  const { newPassword, confirmPassword } = request.body;

  if (!userId || !newPassword || !confirmPassword) {
    response.status(400).json({
      message: "❌ User ID, new password, and confirm password are required!",
    });
    return;
  }

  if (newPassword !== confirmPassword) {
    response.status(400).json({
      message: "❌ Passwords do not match!",
    });
    return;
  }

  try {
    const result = await handleChangePassword(userId, newPassword);

    if (result.success) {
      response.status(200).json({
        message: "✅ Password changed successfully",
        results: result.user,
      });
    } else {
      response.status(400).json({
        message: result.message || "❌ Failed to change password",
      });
    }
  } catch (error) {
    console.error("❌ Change password error:", error);
    response.status(500).json({
      message: "❌ Internal server error during password change",
    });
  }
};

export const checkUserExists = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { email } = request.query;

  if (!email) {
    response.status(400).json({ message: "❌ Email is required!" });
    return;
  }

  try {
    const result = await handleCheckUserExists(email as string);

    if (result.success) {
      response.status(200).json({
        message: "✅ User exists",
        results: result.results,
      });
    } else {
      response.status(200).json({
        message: "❌ User does not exist",
        results: result.results,
      });
    }
  } catch (error) {
    console.error("❌ Check user exists error:", error);
    response
      .status(500)
      .json({ message: "❌ Internal server error during check user exists" });
  }
};

const AuthController = {
  setAuthCookie,
  authByGoogle,
  getUserInfo,
  updateUserInfo,
  changePassword,
  register,
  login,
  logout,
  refreshToken,
  verifyToken,
  checkUserExists,
};

export default AuthController;
