import { startThemeWipe } from "@yasserzakywafaa/client-core/web/motion";
import APP_CONSTANTS from "../shared/app_constants";
import { ApplicationStore } from "./store";
import { Authentication } from "./state";
import { AxiosResponse } from "axios";
import END_POINTS from "../shared/endpoints";
import { User } from "@/src/lib/types/user";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { handleLogoutService } from "@/src/lib/services/auth/authService";
import routes from "../routes";
import { setSessionStorageAuthItems } from "@/src/lib/utils/sessionStorage";
import type { ThemePreference } from "@yasserzakywafaa/client-core";

export interface ApplicationManager {
  handleIsFetching: (isFetching: boolean) => void;
  handleSetAuthInfo: (authInfo: Authentication) => void;
  handleFetchUserInfo: (userId: string) => Promise<User>;
  handleLogout: () => Promise<void>;
  /** The new theme opens from `origin`, the control that was pressed. */
  handleThemePreferenceChange: (
    preference: ThemePreference,
    origin?: Element | null
  ) => Promise<void>;
}

export const useApplicationManager = (
  store: ApplicationStore
): ApplicationManager => {
  const handleIsFetching = (isFetching: boolean) => {
    store.handleIsFetching(isFetching);
  };

  const handleSetAuthInfo = (authInfo: Authentication) => {
    const { USER } = APP_CONSTANTS.SESSION_STORAGE;

    if (!authInfo.isAuthenticated || !authInfo.user) {
      // Clear session storage if not authenticated
      sessionStorage.removeItem(USER);
      sessionStorage.removeItem(APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED);
      store.updateAuthInfo();
      return;
    }

    // Store only essential non-sensitive user data
    const essentialUserData: Partial<User> = {
      _id: authInfo.user?._id,
      name: authInfo.user?.name,
      email: authInfo.user?.email,
      picture: authInfo.user?.picture,
      subscription: authInfo.user?.subscription,
      companyId: authInfo.user?.companyId,
      roles: authInfo.user?.roles, // Include role for permission checks
    };

    // Store in sessionStorage
    setSessionStorageAuthItems(authInfo.isAuthenticated, essentialUserData);

    store.updateAuthInfo(authInfo);
  };

  const handleFetchUserInfo = async (userId: string): Promise<User> => {
    try {
      const response: AxiosResponse<User, User> = await axiosInstance.get(
        END_POINTS.AUTH.USER_INFO,
        {
          params: {
            _id: userId,
          },
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(`❌  Failed to get User Information!  ${error}`);
    }
  };

  const handleThemePreferenceChange = async (
    preference: ThemePreference,
    origin?: Element | null
  ) => {
    startThemeWipe(() => store.setThemePreference(preference), { origin });

    const user = store.state.auth.user;
    if (!store.state.auth.isAuthenticated || !user) {
      return;
    }

    try {
      const response: AxiosResponse<{ results: User }> =
        await axiosInstance.patch(
          END_POINTS.AUTH.UPDATE_USER(user._id),
          {
            preferences: {
              ...user.preferences,
              theme: preference,
            },
          },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

      handleSetAuthInfo({
        isAuthenticated: true,
        user: response.data.results,
      });
    } catch (error) {
      console.error("Failed to persist theme preference:", error);
    }
  };

  const handleLogout = async (): Promise<void> => {
    try {
      store.handleIsFetching(true);
      await handleLogoutService();
      store.updateAuthInfo();
      window.location.href = routes.auth.login;
    } catch (error) {
      console.error("❌ Logout failed:", error);
      throw error;
    } finally {
      store.handleIsFetching(false);
    }
  };

  return {
    handleIsFetching,
    handleSetAuthInfo,
    handleFetchUserInfo,
    handleLogout,
    handleThemePreferenceChange,
  };
};
