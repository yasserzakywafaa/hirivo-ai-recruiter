import {
  DBCollectionsEnum,
  getDocumentByFieldFromDb,
  getDocumentByQueryFromDb,
  getDocumentFromDb,
  saveUserDataToDb,
  updateUserInDb,
} from "../../models/mongoDb";
import {
  GCStorageDestinationType,
  deleteFileFromGCS,
  uploadFileToGCS,
} from "../googleCloudStorage";
import {
  User,
  UserRoleEnum,
  UserStatusEnum,
  getInitialUserData,
} from "../../models/types/user";

import { Authentication } from "../../models/types/auth";
import CONFIG from "../../config";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { createTempFileFromBuffer } from "../../utils/fileSystem";
import path from "path";

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  invitationCode?: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface GoogleLoginData {
  email: string;
  firstName: string;
  lastName: string;
  picture?: string;
}

interface MicrosoftLoginData {
  email: string;
  firstName: string;
  lastName: string;
  picture?: string;
}

interface UpdateUserInfoData {
  userId: string;
  userInfoToUpdate: Partial<User>;
}

export const handleUpdateUserInfo = async (data: UpdateUserInfoData) => {
  const { userId, userInfoToUpdate } = data;
  console.log("ℹ️  handleUpdateUserInfo:", { userId, userInfoToUpdate });

  const userDocument = await getDocumentFromDb(
    new ObjectId(userId),
    DBCollectionsEnum.users
  );

  if (!userDocument) {
    throw new Error("❌ User not found");
  }

  // Filter out undefined values and only update provided fields
  const updateFields: Partial<User> = {};

  if (userInfoToUpdate.name) {
    updateFields.name = userInfoToUpdate.name;
  }
  if (userInfoToUpdate.email) {
    updateFields.email = userInfoToUpdate.email;
  }
  if (userInfoToUpdate.location) {
    updateFields.location = userInfoToUpdate.location;
  }
  if (userInfoToUpdate.timezone) {
    updateFields.timezone = userInfoToUpdate.timezone;
  }
  if (userInfoToUpdate.picture !== undefined) {
    updateFields.picture = userInfoToUpdate.picture;
  }
  if (userInfoToUpdate.preferences) {
    updateFields.preferences = {
      ...userDocument.preferences,
      ...userInfoToUpdate.preferences,
    };
  }

  const updatedUserDocument = (await updateUserInDb(
    userId,
    updateFields
  )) as User;

  return {
    message: "✅ User information updated successfully",
    user: {
      ...updatedUserDocument,
      password: undefined,
    },
  };
};

export const handleUploadUserProfilePicture = async (
  userId: string,
  profilePictureFile: Express.Multer.File,
  destinationType: GCStorageDestinationType = GCStorageDestinationType.PROFILE
): Promise<string> => {
  try {
    // Get current user data to check for existing profile picture
    const currentUser = await getDocumentFromDb(
      new ObjectId(userId),
      DBCollectionsEnum.users
    );
    const existingPictureUrl = currentUser?.picture;

    // Generate unique filename
    const timestamp = Date.now();
    const fileExtension = path.extname(profilePictureFile.originalname);
    const filename = `profile-picture-${profilePictureFile.originalname.replace(
      fileExtension,
      ""
    )}-${userId}-${timestamp}${fileExtension}`;

    const { tempFilePath, cleanup } = createTempFileFromBuffer(
      profilePictureFile,
      "profile-picture"
    );

    // Upload to GCS
    const pictureUrl = await uploadFileToGCS({
      localFilePath: tempFilePath,
      id: userId,
      destinationType,
      filename,
    });

    // Clean up temp file
    cleanup();

    // Update user with profile picture URL
    await updateUserInDb(userId, { picture: pictureUrl });

    // Delete old profile picture from GCS if it exists and is different from the new one
    if (existingPictureUrl && existingPictureUrl !== pictureUrl) {
      try {
        await deleteFileFromGCS(existingPictureUrl);
        console.log(`🗑️  Old profile picture deleted: ${existingPictureUrl}`);
      } catch (deleteError) {
        // Log the error but don't fail the whole operation
        console.error(
          `⚠️ Failed to delete old profile picture: ${existingPictureUrl}`,
          deleteError
        );
      }
    }

    return pictureUrl;
  } catch (error) {
    throw new Error("❌ Error uploading profile picture", {
      cause: error,
    });
  }
};

export const stripPasswordFromUser = (user: User) => {
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const handleRegisterUser = async (
  data: RegisterData
): Promise<Authentication> => {
  const {
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    invitationCode,
  } = data;
  console.log("ℹ️  handleRegisterUser:", {
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    invitationCode,
  });

  // // Validate password strength
  // const passwordRegex =
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  // if (!passwordRegex.test(password)) {
  //   throw new Error(
  //     "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character!"
  //   );
  // }

  if (password !== confirmPassword) {
    throw new Error("Passwords do not match!");
  }

  // Check if user already exists
  const existingUser = await getDocumentByFieldFromDb(
    "email",
    email,
    DBCollectionsEnum.users
  );

  if (existingUser) {
    throw new Error("User already exists!");
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create new user
  const validInvitationCode = invitationCode
    ? CONFIG.INVITATION_CODES.find(
        (code) =>
          code.isActive &&
          code.code.toUpperCase() === invitationCode.toUpperCase()
      )
    : null;

  const userData: User = {
    ...getInitialUserData(),
    email,
    password: hashedPassword,
    name: { givenName: firstName, familyName: lastName },
    status: UserStatusEnum.active,
    roles: [UserRoleEnum.user],
  };

  // If valid invitation code is provided, apply the benefits
  if (validInvitationCode && userData.subscription) {
    userData.subscription.maxAllowed = validInvitationCode.maxMinutes;
    userData.invitationCode = invitationCode;
  }

  const newUserId = await saveUserDataToDb(userData);

  if (newUserId) {
    const userWithId: User = {
      ...userData,
      _id: new ObjectId(newUserId),
      userId: new ObjectId(newUserId).toString(),
    };

    await updateUserInDb(newUserId.toString(), {
      userId: userWithId.userId,
    });

    const userWithoutPassword = stripPasswordFromUser(userWithId);

    console.log("✅ User registered successfully 🔐", {
      user: `${userWithoutPassword.name.givenName} ${userWithoutPassword.name.familyName}`,
      email: userWithoutPassword.email,
      hasValidInvitationCode: !!validInvitationCode,
      invitationCode,
      maxMinutes:
        validInvitationCode?.maxMinutes || userData.subscription?.maxAllowed,
    });

    return {
      user: userWithoutPassword,
      isAuthenticated: true,
    };
  } else {
    throw new Error("❌ Failed to register user!");
  }
};

export const handleLoginUser = async (data: LoginData) => {
  const { email, password } = data;
  console.log("ℹ️  handleLoginUser:", { email });

  // Find user
  const user = (await getDocumentByFieldFromDb(
    "email",
    email,
    DBCollectionsEnum.users
  )) as User;

  if (!user || !user._id || !user.password) {
    throw new Error("Invalid email or password!");
  }

  if (user.status === UserStatusEnum.blocked) {
    throw new Error("User is blocked! Please contact support.");
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new Error("Invalid email or password!");
  }

  // Update last login
  user.lastLogin = new Date();
  await updateUserInDb(user._id.toString(), {
    ...user,
    lastLogin: new Date(),
  });

  const userWithoutPassword = stripPasswordFromUser(user);

  return {
    user: userWithoutPassword,
    isAuthenticated: true,
  };
};

export const handleGoogleLoginOrRegister = async (
  data: GoogleLoginData,
  invitationCode?: string
) => {
  const { email, firstName, lastName, picture } = data;
  console.log("ℹ️  handleGoogleLoginOrRegister:", { email, invitationCode });

  // Find user
  const user = (await getDocumentByFieldFromDb(
    "email",
    email,
    DBCollectionsEnum.users
  )) as User;

  if (user) {
    // LOGIN FLOW
    if (user.status === UserStatusEnum.blocked) {
      throw new Error("User is blocked! Please contact support.");
    }

    // Update last login and picture from Google
    const updates: Partial<User> = { lastLogin: new Date() };
    if (picture) {
      updates.picture = picture;
      user.picture = picture; // Update local object
    }

    if (user._id) {
      await updateUserInDb(user._id.toString(), {
        ...user,
        ...updates,
      });
    }

    const userWithoutPassword = stripPasswordFromUser(user);

    return {
      user: userWithoutPassword,
      isAuthenticated: true,
      isNewUser: false,
    };
  } else {
    // REGISTER FLOW
    console.log("ℹ️  User not found, registering new user from Google");

    // Create random password (user won't know it, but they can reset it if they want to use password login)
    const randomPassword = Math.random().toString(36).slice(-8);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(randomPassword, salt);

    // Validate and apply invitation code if provided
    const validInvitationCode = invitationCode
      ? CONFIG.INVITATION_CODES.find(
          (code) =>
            code.isActive &&
            code.code.toUpperCase() === invitationCode.toUpperCase()
        )
      : null;

    const userData: User = {
      ...getInitialUserData(),
      email,
      password: hashedPassword,
      name: { givenName: firstName, familyName: lastName },
      picture: picture || "",
      status: UserStatusEnum.active,
      roles: [UserRoleEnum.user],
      isGoogleAuth: true, // Mark as Google auth user
    };

    // If valid invitation code is provided, apply the benefits
    if (validInvitationCode && userData.subscription) {
      userData.subscription.maxAllowed = validInvitationCode.maxMinutes;
      userData.invitationCode = invitationCode;
    }

    const newUserId = await saveUserDataToDb(userData);

    if (newUserId) {
      const userWithId: User = {
        ...userData,
        _id: new ObjectId(newUserId),
        userId: new ObjectId(newUserId).toString(),
      };

      await updateUserInDb(newUserId.toString(), {
        userId: userWithId.userId,
      });

      const userWithoutPassword = stripPasswordFromUser(userWithId);

      console.log("✅ User registered successfully via Google 🔐", {
        user: `${userWithoutPassword.name.givenName} ${userWithoutPassword.name.familyName}`,
        email: userWithoutPassword.email,
        hasValidInvitationCode: !!validInvitationCode,
        invitationCode,
      });

      return {
        user: userWithoutPassword,
        isAuthenticated: true,
        isNewUser: true,
      };
    } else {
      throw new Error("❌ Failed to register user via Google!");
    }
  }
};

export const handleMicrosoftLoginOrRegister = async (
  data: MicrosoftLoginData,
  invitationCode?: string
) => {
  const { email, firstName, lastName, picture } = data;
  console.log("ℹ️  handleMicrosoftLoginOrRegister:", { email, invitationCode });

  // Find user
  const user = (await getDocumentByFieldFromDb(
    "email",
    email,
    DBCollectionsEnum.users
  )) as User;

  if (user) {
    // LOGIN FLOW
    if (user.status === UserStatusEnum.blocked) {
      throw new Error("User is blocked! Please contact support.");
    }

    // Update last login and picture from Microsoft
    const updates: Partial<User> = { lastLogin: new Date() };
    if (picture) {
      updates.picture = picture;
      user.picture = picture; // Update local object
    }

    if (user._id) {
      await updateUserInDb(user._id.toString(), {
        ...user,
        ...updates,
      });
    }

    const userWithoutPassword = stripPasswordFromUser(user);

    return {
      user: userWithoutPassword,
      isAuthenticated: true,
      isNewUser: false,
    };
  } else {
    // REGISTER FLOW
    console.log("ℹ️  User not found, registering new user from Microsoft");

    // Create random password (user won't know it, but they can reset it if they want to use password login)
    const randomPassword = Math.random().toString(36).slice(-8);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(randomPassword, salt);

    // Validate and apply invitation code if provided
    const validInvitationCode = invitationCode
      ? CONFIG.INVITATION_CODES.find(
          (code) =>
            code.isActive &&
            code.code.toUpperCase() === invitationCode.toUpperCase()
        )
      : null;

    const userData: User = {
      ...getInitialUserData(),
      email,
      password: hashedPassword,
      name: { givenName: firstName, familyName: lastName },
      picture: picture || "",
      status: UserStatusEnum.active,
      roles: [UserRoleEnum.user],
      isMicrosoftAuth: true, // Mark as Microsoft auth user
    };

    // If valid invitation code is provided, apply the benefits
    if (validInvitationCode && userData.subscription) {
      userData.subscription.maxAllowed = validInvitationCode.maxMinutes;
      userData.invitationCode = invitationCode;
    }

    const newUserId = await saveUserDataToDb(userData);

    if (newUserId) {
      const userWithId: User = {
        ...userData,
        _id: new ObjectId(newUserId),
        userId: new ObjectId(newUserId).toString(),
      };

      await updateUserInDb(newUserId.toString(), {
        userId: userWithId.userId,
      });

      const userWithoutPassword = stripPasswordFromUser(userWithId);

      console.log("✅ User registered successfully via Microsoft 🔐", {
        user: `${userWithoutPassword.name.givenName} ${userWithoutPassword.name.familyName}`,
        email: userWithoutPassword.email,
        hasValidInvitationCode: !!validInvitationCode,
        invitationCode,
      });

      return {
        user: userWithoutPassword,
        isAuthenticated: true,
        isNewUser: true,
      };
    } else {
      throw new Error("❌ Failed to register user via Microsoft!");
    }
  }
};

export const handleChangePassword = async (
  userId: string,
  newPassword: string
) => {
  console.log("ℹ️  handleChangePassword:", { userId });

  // Find user
  const user = (await getDocumentFromDb(
    new ObjectId(userId),
    DBCollectionsEnum.users
  )) as User;

  if (!user || !user._id) {
    return {
      success: false,
      message: "❌ User not found!",
    };
  }

  if (user.status === UserStatusEnum.blocked) {
    return {
      success: false,
      message: "❌ User is blocked! Please contact support.",
    };
  }

  try {
    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user with new password
    const updatedUser = (await updateUserInDb(userId, {
      password: hashedPassword,
    })) as User;

    // Remove password from response
    const { password: _, ...userWithoutPassword } = updatedUser;

    console.log("✅ Password changed successfully 🔐", {
      user: `${userWithoutPassword.name.givenName} ${userWithoutPassword.name.familyName}`,
      email: userWithoutPassword.email,
    });

    return {
      success: true,
      message: "✅ Password changed successfully",
      user: userWithoutPassword,
    };
  } catch (error) {
    console.error("❌ Password change error:", error);
    return {
      success: false,
      message: "❌ Failed to change password!",
    };
  }
};

export const handleCheckUserExists = async (email: string) => {
  console.log("ℹ️  handleCheckUserExists:", { email });

  // Email is already normalized by the validation middleware
  const user = (await getDocumentByQueryFromDb(
    { email },
    DBCollectionsEnum.users
  )) as User;

  if (!user || !user._id) {
    console.error("❌ User not found 🔐", { email });
    return {
      success: false,
      message: "❌ User not found",
      results: {
        email: email,
      },
    };
  }

  console.log("✅ User exists 🔐", { email: user.email });

  return {
    success: true,
    message: "✅ User exists",
    results: {
      userId: user._id,
      email: user.email,
    },
  };
};
