"use client";

import {
  ApplicationInitialState,
  Authentication,
  CookiesProps,
  TrackingInfo,
  getApplicationInitialState,
  resolveThemePreferenceForUser,
} from "./state";
import { SubscriptionPlanEnum, User } from "@/src/lib/types/user";
import { darkBackground, white } from "../shared/themes";

import APP_CONSTANTS from "../shared/app_constants";
import type { ThemePreference } from "@yasserzakywafaa/client-core";
import { removeSessionStorageAuthItems } from "../../utils/sessionStorage";
import { updateGlobalAuthState } from "@/src/lib/api/axiosInstance";
import { useState } from "react";

export const applyThemeToDOM = (theme: "light" | "dark") => {
  const themeColorMetaTag = document.getElementById("theme-color");

  switch (theme) {
    case "light":
      themeColorMetaTag && themeColorMetaTag.setAttribute("content", white);
      document.body.classList.remove(APP_CONSTANTS.APP_THEME_CLASS.DARK);
      document.body.classList.add(APP_CONSTANTS.APP_THEME_CLASS.LIGHT);
      break;

    case "dark":
      themeColorMetaTag &&
        themeColorMetaTag.setAttribute("content", darkBackground);
      document.body.classList.remove(APP_CONSTANTS.APP_THEME_CLASS.LIGHT);
      document.body.classList.add(APP_CONSTANTS.APP_THEME_CLASS.DARK);
      break;
  }
};

export interface ApplicationStore {
  state: ApplicationInitialState;
  updateState: (newState: ApplicationInitialState) => void;
  handleIsFetching: (handleIsFetching: boolean) => void;
  setCookiesProps: (cookiesProps: CookiesProps) => void;
  setPreviousUrl: (previousUrl: string) => void;
  setTrackingInfo: (trackingInfo: TrackingInfo) => void;
  handleIsFetchingUserInfo: (isFetchingUserInfo: boolean) => void;
  setThemePreference: (themePreference: ThemePreference) => void;
  updateAuthInfo: (authInfo?: Authentication) => void;
  setCompanyAdminUser: (companyAdminUser: User | null) => void;
}

const useApplicationStore = (): ApplicationStore => {
  const [state, setState] = useState<ApplicationInitialState>(
    getApplicationInitialState()
  );

  const updateState = (newState: ApplicationInitialState) => {
    setState(newState);
  };

  const handleIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setCookiesProps = (cookiesProps: CookiesProps) => {
    setState((prev) => ({
      ...prev,
      cookiesProps,
    }));
  };

  const setPreviousUrl = (previousUrl: string) => {
    setState((prev) => ({
      ...prev,
      previousUrl,
    }));
  };

  const setTrackingInfo = (trackingInfo: TrackingInfo) => {
    setState((prev) => ({
      ...prev,
      trackingInfo,
    }));
  };

  const handleIsFetchingUserInfo = (isFetchingUserInfo: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetchingUserInfo,
    }));
  };

  const setThemePreference = (themePreference: ThemePreference) => {
    setState((prev) => ({
      ...prev,
      themePreference,
    }));

    localStorage.setItem(
      APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
      themePreference
    );
  };

  const updateAuthInfo = (authInfo?: Authentication) => {
    if (authInfo) {
      const themePreference = resolveThemePreferenceForUser(authInfo.user);

      const newAuthState = {
        isAuthenticated: authInfo.isAuthenticated,
        user: authInfo.user,
      };

      setState((prev) => ({
        ...prev,
        themePreference,
        auth: newAuthState,
      }));

      localStorage.setItem(
        APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
        themePreference
      );

      // Update global auth state for axios interceptor
      updateGlobalAuthState(newAuthState);
    } else {
      const {
        AUTHENTICATED: IS_AUTHENTICATION,
        TOKEN,
        USER,
      } = APP_CONSTANTS.SESSION_STORAGE;
      const storedToken = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${TOKEN}=`))
        ?.split("=")[1];
      const storedUser = sessionStorage.getItem(USER);
      const parsedUser: User | null = storedUser
        ? (JSON.parse(storedUser) as User)
        : null;
      const storedIsAuthenticated = sessionStorage.getItem(IS_AUTHENTICATION);

      if (parsedUser && parsedUser._id) {
        const newAuthState = {
          token: storedToken,
          isAuthenticated: storedIsAuthenticated === "true" ? true : false,
          user: storedUser ? JSON.parse(storedUser) : null,
        };

        setState((prev) => ({
          ...prev,
          auth: newAuthState,
          userType: {
            isFreeUser:
              parsedUser.subscription.type === SubscriptionPlanEnum.Free,
            isPaidUser:
              parsedUser.subscription.type !== SubscriptionPlanEnum.Free,
            isBasicUser:
              parsedUser.subscription.type === SubscriptionPlanEnum.Basic,
            isStandardUser:
              parsedUser.subscription.type === SubscriptionPlanEnum.Standard,
            isGrowthUser:
              parsedUser.subscription.type === SubscriptionPlanEnum.Growth,
            isEnterpriseUser:
              parsedUser.subscription.type === SubscriptionPlanEnum.Enterprise,
          },
        }));

        // Update global auth state for axios interceptor
        updateGlobalAuthState(newAuthState);
      } else {
        setState((prev) => ({
          ...prev,
          auth: { isAuthenticated: false, user: null },
        }));
        removeSessionStorageAuthItems();
      }
    }
  };

  const setCompanyAdminUser = (companyAdminUser: User | null) => {
    setState((prev) => ({
      ...prev,
      companyAdminUser,
    }));
  };

  return {
    state,
    updateState,
    handleIsFetching,
    setCookiesProps,
    setPreviousUrl,
    setTrackingInfo,
    handleIsFetchingUserInfo,
    setThemePreference,
    updateAuthInfo,
    setCompanyAdminUser,
  };
};

export default useApplicationStore;
