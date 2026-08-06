import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ApiResponse } from "@/src/lib/types/types";
import { AxiosResponse } from "axios";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { MicrosoftAuthStore } from "./store";
import { MicrosoftAuthTypeEnum } from "../MicrosoftAuth";
import { User } from "@/src/lib/types/user";
import axiosInstance from "@/src/lib/api/axiosInstance";
import routes from "@/src/lib/application/routes";

export interface MicrosoftAuthManager {
  handleInitiateMicrosoftAuth: (
    userId?: string,
    authType?: MicrosoftAuthTypeEnum,
    invitationCode?: string
  ) => Promise<{ authUrl: string }>;
  handleDisconnectEmail: () => Promise<User>;
}

export const useMicrosoftAuthManager = (
  store: MicrosoftAuthStore
): MicrosoftAuthManager => {
  const handleInitiateMicrosoftAuth = async (
    userId?: string,
    authType?: MicrosoftAuthTypeEnum,
    invitationCode?: string
  ): Promise<{ authUrl: string }> => {
    store.setIsFetching(true);

    console.log("🔍 Initiating Microsoft OAuth 🔍", {
      authType,
      invitationCode,
    });

    try {
      // If authType is provided, we use the current location as callback to return to
      let callbackUrl = authType
        ? window.location.href
        : `${APP_CONSTANTS.APP_URL}${routes.dashboard.integrations}`;

      // Add invitation code to callback URL if provided
      if (invitationCode && authType) {
        const url = new URL(callbackUrl);
        url.searchParams.set("invitationCode", invitationCode);
        callbackUrl = url.toString();
      }

      const response: AxiosResponse<ApiResponse<{ authUrl: string }>> =
        await axiosInstance.get(END_POINTS.MICROSOFT.INITIATE, {
          params: {
            userId,
            callbackUrl,
            authType,
            invitationCode,
          },
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        });

      const { authUrl } = response.data.results;

      // Store intent for better UX on return
      localStorage.setItem(
        APP_CONSTANTS.LOCAL_STORAGE.MICROSOFT_CONNECTION_INTENT,
        "true"
      );

      window.location.href = authUrl;

      return response.data.results;
    } catch (error: any) {
      console.error("❌ Failed to initiate Microsoft OAuth:", error);
      throw error;
    } finally {
      // store.setIsFetching(false);
    }
  };

  const handleDisconnectEmail = async (): Promise<User> => {
    store.setIsFetching(true);

    console.log("🔍 Disconnecting Microsoft 🔍");

    try {
      const response: AxiosResponse<ApiResponse<User>> =
        await axiosInstance.delete(END_POINTS.MICROSOFT.DISCONNECT, {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        });

      return response.data.results;
    } catch (error) {
      console.error("Failed to disconnect Microsoft:", error);
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    handleInitiateMicrosoftAuth,
    handleDisconnectEmail,
  };
};
