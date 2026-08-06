"use client";

import { ProfileState, getProfileInitialState } from "./state";
import { UpdateUserInfoData, User } from "@/src/lib/types/user";

import { useState } from "react";

export interface ProfileStore {
  state: ProfileState;
  setIsFetching: (isFetching: boolean) => void;
  setIsChangingPassword: (isChangingPassword: boolean) => void;
  setIsEditMode: (isEditMode: boolean) => void;
  setSelectedProfilePictureFile: (file: File | null) => void;
  setProfilePicturePreviewUrl: (url: string | null) => void;
  setFormData: (formData: UpdateUserInfoData) => void;
  setPasswordData: (passwordData: {
    newPassword: string;
    confirmPassword: string;
  }) => void;
  setUser: (user: User) => void;
  setError: (field: string, error: string) => void;
  clearError: (field: string) => void;
  clearAllErrors: () => void;
  setIsDirty: (isDirty: boolean) => void;
  clearProfilePictureState: () => void;
  resetState: () => void;
}

const useProfileStore = (): ProfileStore => {
  const [state, setState] = useState<ProfileState>(getProfileInitialState());

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({ ...prev, isFetching }));
  };

  const setIsChangingPassword = (isChangingPassword: boolean) => {
    setState((prev) => ({ ...prev, isChangingPassword }));
  };

  const setIsEditMode = (isEditMode: boolean) => {
    setState((prev) => ({ ...prev, isEditMode }));
  };

  const setSelectedProfilePictureFile = (file: File | null) => {
    setState((prev) => ({ ...prev, selectedProfilePictureFile: file }));
  };

  const setProfilePicturePreviewUrl = (url: string | null) => {
    setState((prev) => ({ ...prev, profilePicturePreviewUrl: url }));
  };

  const setFormData = (formData: UpdateUserInfoData) => {
    setState((prev) => ({ ...prev, formData }));
  };

  const setPasswordData = (passwordData: {
    newPassword: string;
    confirmPassword: string;
  }) => {
    setState((prev) => ({ ...prev, passwordData }));
  };

  const setUser = (user: User) => {
    setState((prev) => ({ ...prev, user }));
  };

  const setError = (field: string, error: string) => {
    setState((prev) => ({
      ...prev,
      errors: { ...prev.errors, [field]: error },
    }));
  };

  const clearError = (field: string) => {
    setState((prev) => {
      const newErrors = { ...prev.errors };
      delete newErrors[field];
      return { ...prev, errors: newErrors };
    });
  };

  const clearAllErrors = () => {
    setState((prev) => ({ ...prev, errors: {} }));
  };

  const setIsDirty = (isDirty: boolean) => {
    setState((prev) => ({ ...prev, isDirty }));
  };

  const clearProfilePictureState = () => {
    setState((prev) => ({
      ...prev,
      profilePicturePreviewUrl: null,
      selectedProfilePictureFile: null,
      formData: {
        name: {
          givenName: "",
          familyName: "",
        },
        email: "",
      },
    }));
  };

  const resetState = () => {
    setState(getProfileInitialState());
  };

  return {
    state,
    setUser,
    setFormData,
    setPasswordData,
    setIsFetching,
    setIsChangingPassword,
    setIsEditMode,
    setError,
    clearError,
    clearAllErrors,
    setIsDirty,
    resetState,
    setSelectedProfilePictureFile,
    setProfilePicturePreviewUrl,
    clearProfilePictureState,
  };
};

export default useProfileStore;
