import { UpdateUserInfoData, User } from "@/src/lib/types/user";

export interface ProfileState {
  isFetching: boolean;
  isEditMode: boolean;
  isChangingPassword: boolean;
  user: User | null;
  formData: UpdateUserInfoData;
  passwordData: {
    newPassword: string;
    confirmPassword: string;
  };
  errors: Record<string, string>;
  isDirty: boolean;
  profilePicturePreviewUrl: string | null;
  selectedProfilePictureFile: File | null;
}

export const getProfileInitialState = (): ProfileState => {
  return {
    isFetching: false,
    isEditMode: false,
    isChangingPassword: false,
    user: null,
    formData: {
      name: {
        givenName: "",
        familyName: "",
      },
      email: "",
      picture: undefined,
    },
    passwordData: {
      newPassword: "",
      confirmPassword: "",
    },
    errors: {},
    isDirty: false,
    profilePicturePreviewUrl: null,
    selectedProfilePictureFile: null,
  };
};
