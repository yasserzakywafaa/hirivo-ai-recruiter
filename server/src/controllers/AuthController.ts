import { pickProfileUpdate } from "../utils/profileUpdate";
import { NextFunction, Request, Response } from "express";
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
  handleRegisterUser,
  handleUpdateUserInfo,
  handleUploadUserProfilePicture,
  stripPasswordFromUser,
} from "../services/auth/auth";
import { JwtPayload } from "jsonwebtoken";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import axios from "axios";
import { TokenService } from "../services/tokenService";
import { issueAuthSession } from "../utils/authSession";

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
      const userDocument = await getDocumentByFieldFromDb(
        "userId",
        userId,
        DBCollectionsEnum.users
      );
      if (!userDocument) {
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

    const accessToken = issueAuthSession(response, user);
    const userWithoutPassword = stripPasswordFromUser(user);

    console.log("ℹ️  authByGoogle", {
      userName: `${user.name.givenName} ${user.name.familyName}`,
      userEmail: user.email,
    });

    response.status(200).json({ token: accessToken, user: userWithoutPassword });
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
  _next: NextFunction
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

    response.status(200).json(stripPasswordFromUser(userDocument));
  } catch (error) {
    response
      .status(500)
      .json({ message: "❌ Failed to get user information!" });
  }
};

export const updateUserInfo = async (
  request: Request,
  response: Response,
  _next: NextFunction
) => {
  const { userId } = request.params;
  const { pictureOperation, givenName, familyName, ...rest } =
    request.body ?? {};
  // Only profile fields: roles, companyId, status, password etc. are server-owned.
  const updateData: Record<string, unknown> = pickProfileUpdate(rest) ?? {};
  if (
    rest &&
    typeof rest === "object" &&
    Object.keys(rest).length > 0 &&
    !pickProfileUpdate(rest) &&
    !givenName &&
    !familyName &&
    !pictureOperation
  ) {
    response.status(400).json({ message: "❌ No editable profile fields" });
    return;
  }

  if (givenName || familyName) {
    updateData.name = {
      givenName: givenName || "",
      familyName: familyName || "",
    };
  }

  try {
    let shouldUpdatePicture = false;
    let pictureUrl: string | null | undefined;

    const files = request.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;
    const pictureFile = files?.[CONFIG.REQUEST_FILE_NAME]?.[0];

    if (pictureOperation === "update" && pictureFile) {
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

      const maxSize = 5 * 1024 * 1024;
      if (pictureFile.size > maxSize) {
        response.status(400).json({
          message: "❌ File size too large. Maximum size is 5MB.",
        });
        return;
      }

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
    const { isAuthenticated, user } = await handleRegisterUser({
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      invitationCode,
    });

    const token = user ? issueAuthSession(response, user as User) : null;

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
    const { isAuthenticated, user } = await handleLoginUser({
      email,
      password,
    });

    const token = user ? issueAuthSession(response, user as User) : null;

    console.log("🍪 Login successful", {
      isAuthenticated,
      userName: `${user.name.givenName} ${user.name.familyName}`,
      userEmail: user.email,
    });

    response.status(200).json({ isAuthenticated, token, user });
  } catch (error: any) {
    if (error instanceof Error) {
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

export const logout = async (_request: Request, response: Response) => {
  try {
    TokenService.clearTokenCookies(response);
    response.status(200).json({ message: "🍪 Logged out successfully" });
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
  _next: NextFunction
) => {
  const { accessToken } = TokenService.extractTokenFromCookies(request);

  if (!accessToken) {
    response.status(401).json({ message: "❌ No token provided" });
    return;
  }

  try {
    TokenService.verifyAccessToken(accessToken);
    response.status(200).json({ message: "✅ Token is valid" });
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
  _next: NextFunction
) => {
  const refreshTokenValue = TokenService.extractRefreshToken(request);

  if (!refreshTokenValue) {
    response.status(401).json({ message: "❌ No refresh token provided" });
    return;
  }

  try {
    const decoded = TokenService.verifyRefreshToken(refreshTokenValue);
    const tokenPair = TokenService.generateTokenPair(
      {
        userId: decoded.userId,
        email: decoded.email,
      },
      decoded.tokenVersion
    );

    TokenService.setTokenCookies(response, tokenPair);

    response.status(200).json({
      message: "🍪 Token refreshed successfully",
      token: tokenPair.accessToken,
    });
  } catch (error) {
    response.status(401).json({ message: "❌ Token refresh failed" });
  }
};

export const changePassword = async (
  request: Request,
  response: Response,
  _next: NextFunction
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
  _next: NextFunction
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
