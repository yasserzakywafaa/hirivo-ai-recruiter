"use client";

import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ApiResponse } from "@/src/lib/types/types";
import { AxiosResponse } from "axios";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { ProfileStore } from "./store";
import { User } from "@/src/lib/types/user";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface ProfileManager {
  handleLoadUserProfile: () => Promise<void>;
  handleProfilePictureUpload: (file: File) => void;
  handleValidateForm: () => boolean;
  /** Both tell the user how it went, and return true when saved. */
  handleSaveUserProfile: () => Promise<boolean>;
  handleChangePassword: () => Promise<boolean>;
}

export const useProfileManager = (store: ProfileStore): ProfileManager => {
  const {
    store: {
      state: { auth },
    },
    manager: { handleFetchUserInfo, handleSetAuthInfo },
  } = useApplicationContext();
  const t = useTranslations("DASHBOARD.PAGES.PROFILE.NOTIFICATIONS");

  const handleLoadUserProfile = async (): Promise<void> => {
    if (!auth.user?._id) {
      Notify({
        type: ToastTypes.Error,
        content: "User not authenticated",
      });
      return;
    }

    store.setIsFetching(true);
    store.clearAllErrors();

    try {
      const updatedUser = await handleFetchUserInfo(auth.user._id);
      store.setUser(updatedUser);
      store.setFormData({
        name: updatedUser.name,
        email: updatedUser.email,
        location: updatedUser.location,
        timezone: updatedUser.timezone,
        picture: updatedUser.picture || "",
      });
    } catch (error) {
      console.error("Failed to load user profile:", error);
      Notify({
        type: ToastTypes.Error,
        content: "Failed to load profile. Please refresh the page.",
      });
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleProfilePictureUpload = (file: File): void => {
    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      alert("File size must be less than 5MB");
      return;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);

    // Update store
    store.setIsDirty(true);
    store.setSelectedProfilePictureFile(file);
    store.setProfilePicturePreviewUrl(previewUrl);
  };

  const handleValidateForm = (): boolean => {
    const { formData } = store.state;
    if (!formData) return false;

    store.clearAllErrors();
    let isValid = true;

    // Validate required fields
    if (!formData.name.givenName.trim()) {
      store.setError("firstName", t("FIRST_NAME_REQUIRED"));
      isValid = false;
    }

    if (!formData.name.familyName.trim()) {
      store.setError("lastName", t("LAST_NAME_REQUIRED"));
      isValid = false;
    }

    if (!formData.email.trim()) {
      store.setError("email", t("EMAIL_REQUIRED"));
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      store.setError("email", t("INVALID_EMAIL_ADDRESS"));
      isValid = false;
    }

    return isValid;
  };

  const handleSaveUserProfile = async (): Promise<boolean> => {
    if (!store.state.user?._id) {
      Notify({
        type: ToastTypes.Error,
        content: "No user data to save",
      });
      return false;
    }

    if (!handleValidateForm()) {
      return false;
    }

    try {
      store.setIsFetching(true);
      store.clearAllErrors();
      const updateFormData = new FormData();
      const { name, email, location, timezone, picture } = store.state.formData;
      if (name.givenName) {
        updateFormData.append("givenName", name.givenName);
      }
      if (name.familyName) {
        updateFormData.append("familyName", name.familyName);
      }
      if (email) {
        updateFormData.append("email", email);
      }
      if (location) {
        updateFormData.append("location", location);
      }
      if (timezone) {
        updateFormData.append("timezone", timezone);
      }
      if (picture) {
        updateFormData.append("picture", picture);
      }

      // Add logo file if selected
      if (store.state.selectedProfilePictureFile) {
        updateFormData.append(
          APP_CONSTANTS.REQUEST_FILE_NAME,
          store.state.selectedProfilePictureFile
        );
        updateFormData.append("pictureOperation", "update");
      } else if (
        store.state.formData.picture === undefined &&
        store.state.formData.picture
      ) {
        // User explicitly removed the picture (clearPicture was called)
        updateFormData.append("pictureOperation", "remove");
      }

      const response: AxiosResponse<ApiResponse<User>> =
        await axiosInstance.patch(
          END_POINTS.AUTH.UPDATE_USER(store.state.user._id),
          updateFormData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );

      const updatedUser = response.data.results;
      store.setUser(updatedUser);
      store.setIsEditMode(false);
      store.clearProfilePictureState();

      // Update global auth state
      handleSetAuthInfo({
        isAuthenticated: true,
        user: updatedUser,
      });

      Notify({
        type: ToastTypes.Success,
        content: t("PROFILE_UPDATED"),
      });
      return true;
    } catch (error) {
      console.error("Failed to save user profile:", error);
      const errorMessage = getAxiosError(error);
      Notify({
        type: ToastTypes.Error,
        content: errorMessage || t("PROFILE_UPDATE_FAILED"),
      });
      return false;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleChangePassword = async (): Promise<boolean> => {
    if (!store.state.user?._id) {
      Notify({
        type: ToastTypes.Error,
        content: "No user data to update password",
      });
      return false;
    }

    const { newPassword, confirmPassword } = store.state.passwordData;

    // Validate password fields
    if (!newPassword.trim()) {
      store.setError("newPassword", "New password is required");
      return false;
    }

    if (!confirmPassword.trim()) {
      store.setError("confirmPassword", "Confirm password is required");
      return false;
    }

    if (newPassword !== confirmPassword) {
      store.setError("confirmPassword", t("PASSWORD_MISMATCH"));
      return false;
    }

    try {
      store.setIsChangingPassword(true);
      store.clearAllErrors();

      const response: AxiosResponse<ApiResponse<User>> =
        await axiosInstance.post(
          END_POINTS.AUTH.CHANGE_PASSWORD(store.state.user._id),
          {
            newPassword,
            confirmPassword,
          },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

      const updatedUser = response.data.results;
      store.setUser(updatedUser);

      // Clear password fields
      store.setPasswordData({ newPassword: "", confirmPassword: "" });

      // Update global auth state
      handleSetAuthInfo({
        isAuthenticated: true,
        user: updatedUser,
      });

      Notify({
        type: ToastTypes.Success,
        content: t("PASSWORD_CHANGED_SUCCESS"),
      });
      return true;
    } catch (error) {
      console.error("Failed to change password:", error);
      const errorMessage = getAxiosError(error);
      Notify({
        type: ToastTypes.Error,
        content: errorMessage || t("PASSWORD_CHANGE_FAILED"),
      });
      return false;
    } finally {
      store.setIsChangingPassword(false);
    }
  };

  return {
    handleLoadUserProfile,
    handleProfilePictureUpload,
    handleValidateForm,
    handleSaveUserProfile,
    handleChangePassword,
  };
};
