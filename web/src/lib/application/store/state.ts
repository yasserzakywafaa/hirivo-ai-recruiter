import {
  getInitialThemePreference,
  getThemePreferenceFromUser,
  type ThemePreference,
} from "@yasserzakywafaa/client-core";
import { User } from "@/src/lib/types/user";

import APP_CONSTANTS from "../shared/app_constants";

export interface ApplicationInitialState {
  isFetching: boolean;
  isFetchingUserInfo: boolean;
  themePreference: ThemePreference;
  cookiesProps: CookiesProps;
  auth: Authentication;
  previousUrl: string;
  trackingInfo: TrackingInfo;
  userType: UserType;
  companyAdminUser: User | null;
}

export interface CookiesProps {
  userCountryCode: string;
  showCookieBanner: boolean;
}

export interface UserType {
  isFreeUser: boolean;
  isPaidUser: boolean;
  isBasicUser: boolean;
  isStandardUser: boolean;
  isGrowthUser: boolean;
  isEnterpriseUser: boolean;
}

export interface TrackingInfo {
  clientId: string;
}

export interface Authentication {
  isAuthenticated: boolean;
  user: AuthenticateUser | null;
}

export type AuthenticateUser = User;

const themePreferenceConfig = {
  storageKey: APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
};

export const resolveThemePreferenceForUser = (
  user?: User | null
): ThemePreference => {
  return (
    getThemePreferenceFromUser(user) ??
    getInitialThemePreference(user, themePreferenceConfig)
  );
};

export const getApplicationInitialState = (): ApplicationInitialState => {
  return {
    isFetching: false,
    isFetchingUserInfo: true,
    // Stable SSR default; hydrated from storage on client mount.
    themePreference: "light",
    previousUrl: "",
    cookiesProps: {
      userCountryCode: "",
      showCookieBanner: false,
    },
    auth: {
      user: null,
      isAuthenticated: false,
    },
    userType: {
      isFreeUser: true,
      isPaidUser: false,
      isBasicUser: false,
      isStandardUser: false,
      isGrowthUser: false,
      isEnterpriseUser: false,
    },
    trackingInfo: {
      clientId: "",
    },
    companyAdminUser: null,
  };
};
