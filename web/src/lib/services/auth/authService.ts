import {
  AxiosErrorTranslations,
  getAxiosError,
} from "@/src/lib/utils/getAxiosError";

import { Authentication } from "@/src/lib/application/store/state";
import { AxiosResponse } from "axios";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { removeSessionStorageAuthItems } from "../../utils/sessionStorage";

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

export const handleRegisterService = async (
  data: RegisterData
): Promise<Authentication> => {
  try {
    const response: AxiosResponse<Authentication, any> =
      await axiosInstance.post(END_POINTS.AUTH.REGISTER, data);

    return response.data;
  } catch (error) {
    throw getAxiosError(error);
  }
};

export const handleLoginService = async (
  data: LoginData,
  translations: AxiosErrorTranslations
): Promise<Authentication> => {
  try {
    const response: AxiosResponse<Authentication, any> =
      await axiosInstance.post(END_POINTS.AUTH.LOGIN, data);

    console.log("🍪 Cookie: Logged in successfully");

    return response.data;
  } catch (error) {
    throw getAxiosError(error, translations);
  }
};

export const handleLogoutService = async (): Promise<void> => {
  try {
    // Call the logout endpoint to clear server-side session
    await axiosInstance.post(END_POINTS.AUTH.LOGOUT);
  } catch (error) {
    console.error("❌ Logout error:", error);
  } finally {
    // Clear client-side session regardless of server response
    removeSessionStorageAuthItems();
  }
};
