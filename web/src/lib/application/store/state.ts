import { PaletteMode } from "@mui/material";
import { User } from "@/src/lib/types/user";

export interface ApplicationInitialState {
  isFetching: boolean;
  isFetchingUserInfo: boolean;
  themeMode: PaletteMode;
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

export const getApplicationInitialState = (): ApplicationInitialState => {
  return {
    isFetching: false,
    isFetchingUserInfo: true,
    themeMode: "light",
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
