"use client";

import "./App.scss";

import { darkTheme, lightTheme } from "./shared/themes";
import { useEffect, useState } from "react";

import APP_CONSTANTS from "./shared/app_constants";
import { CookiesProps } from "./store/state";
import { CssBaseline } from "@mui/material";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { Notification } from "@/src/components/shared/Notification/Notification";
import { ThemeProvider } from "@emotion/react";
import { User } from "../types/user";
import { applyThemeToDOM } from "./store/store";
import { resolveThemePreferenceForUser, getApplicationInitialState } from "./store/state";
import { getCompanyAdminUserByCompanyId } from "../api/(services)/company";
import { getSessionStorageAuthItems } from "@/src/lib/utils/sessionStorage";
import { useAppResolvedThemeMode } from "@/src/lib/hooks/useAppResolvedThemeMode";
import { useApplicationContext } from "./store/Provider";

interface ClientSideWrapperProps {
  children: React.ReactNode;
  cookiesProps: CookiesProps;
}

const ClientSideWrapper = ({
  children,
  cookiesProps,
}: ClientSideWrapperProps) => {
  const {
    store: {
      state,
      setCookiesProps,
      handleIsFetchingUserInfo,
      setCompanyAdminUser,
      setThemePreference,
    },
    manager: { handleSetAuthInfo, handleFetchUserInfo },
  } = useApplicationContext();

  const resolvedThemeMode = useAppResolvedThemeMode();
  const [isClientSide, setIsClientSide] = useState(false);
  const [isInitialFetchComplete, setIsInitialFetchComplete] = useState(false);

  const handleUpdates = async () => {
    handleIsFetchingUserInfo(true);
    const storedAuthInfo = getSessionStorageAuthItems();

    if (!storedAuthInfo.isAuthenticated) {
      handleSetAuthInfo(getApplicationInitialState().auth);
    } else {
      const userId = storedAuthInfo.user?._id;
      if (userId) {
        try {
          const fetchedUser = await handleFetchUserInfo(userId);
          handleSetAuthInfo({
            isAuthenticated: true,
            user: fetchedUser,
          });
          setThemePreference(fetchedUser.preferences.theme);

          const essentialUserData: Partial<User> = {
            _id: fetchedUser?._id,
            name: fetchedUser?.name,
            email: fetchedUser?.email,
            picture: fetchedUser?.picture,
            subscription: fetchedUser?.subscription,
            companyId: fetchedUser?.companyId,
            roles: fetchedUser?.roles,
          };

          // Update session storage only after successful fetch
          sessionStorage.setItem(
            APP_CONSTANTS.SESSION_STORAGE.USER,
            JSON.stringify(essentialUserData)
          );

          if (fetchedUser.companyId) {
            const adminUser = await getCompanyAdminUserByCompanyId(
              fetchedUser.companyId
            );
            setCompanyAdminUser(adminUser);
          } else {
            setCompanyAdminUser(null);
          }
        } catch (error) {
          console.error("Failed to fetch user info on initial load:", error);
          // Clear auth state if fetch fails
          handleSetAuthInfo(getApplicationInitialState().auth);
          sessionStorage.removeItem(APP_CONSTANTS.SESSION_STORAGE.USER);
        }
      } else {
        // If authenticated but no user ID, clear auth state
        handleSetAuthInfo(getApplicationInitialState().auth);
      }
    }

    handleIsFetchingUserInfo(false);
    setIsInitialFetchComplete(true);
    setCookiesProps(cookiesProps);
  };

  useEffect(() => {
    const storedAuthInfo = getSessionStorageAuthItems();
    setThemePreference(resolveThemePreferenceForUser(storedAuthInfo.user));
    setIsClientSide(true);
    handleUpdates();
  }, []);

  useEffect(() => {
    applyThemeToDOM(resolvedThemeMode);
  }, [resolvedThemeMode, state.themePreference]);

  const activeTheme =
    resolvedThemeMode === "light" ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <Notification />
      {/* Always render children for SEO, but show loading state on client */}
      {!isClientSide || isInitialFetchComplete ? children : <LoaderLogo />}
    </ThemeProvider>
  );
};

export default ClientSideWrapper;
