import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";

export const getSessionStorageAuthItems = () => {
  try {
    // Try session storage first
    let isAuthenticated =
      sessionStorage.getItem(APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED) ===
      "true";
    let userStr = sessionStorage.getItem(APP_CONSTANTS.SESSION_STORAGE.USER);
    let user = userStr ? JSON.parse(userStr) : null;

    // If not found in session storage, try localStorage as fallback
    if (!isAuthenticated || !user) {
      console.log("🔍 Session storage empty, checking localStorage...");
      isAuthenticated =
        localStorage.getItem(APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED) ===
        "true";
      userStr = localStorage.getItem(APP_CONSTANTS.SESSION_STORAGE.USER);
      user = userStr ? JSON.parse(userStr) : null;

      // If found in localStorage, restore to session storage
      if (isAuthenticated && user) {
        console.log("🔍 Restoring auth from localStorage to sessionStorage");
        sessionStorage.setItem(
          APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED,
          isAuthenticated.toString()
        );
        sessionStorage.setItem(
          APP_CONSTANTS.SESSION_STORAGE.USER,
          JSON.stringify(user)
        );
      }
    }

    // console.log("🔍 getSessionStorageAuthItems:", {
    //   isAuthenticated,
    //   hasUser: !!user,
    //   userStr: userStr ? "present" : "null",
    //   hostname:
    //     typeof window !== "undefined" ? window.location.hostname : "server",
    //   pathname:
    //     typeof window !== "undefined" ? window.location.pathname : "server",
    // });

    return {
      isAuthenticated,
      user,
    };
  } catch (error) {
    console.error("🔍 Error reading session storage:", error);
    return {
      isAuthenticated: false,
      user: null,
    };
  }
};

export const removeSessionStorageAuthItems = () => {
  // Remove from both sessionStorage and localStorage
  const keys = [
    APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED,
    APP_CONSTANTS.SESSION_STORAGE.USER,
    APP_CONSTANTS.SESSION_STORAGE.TOKEN,
  ];

  keys.forEach((key) => {
    console.log("🔍 Removing from storage:", key);
    sessionStorage.removeItem(key);
    // Also remove from localStorage for cross-tab consistency
    localStorage.removeItem(key);
  });
};

export const setSessionStorageAuthItems = (
  isAuthenticated: boolean,
  user: any
) => {
  try {
    // Store in sessionStorage (tab-specific)
    sessionStorage.setItem(
      APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED,
      isAuthenticated.toString()
    );
    if (user) {
      sessionStorage.setItem(
        APP_CONSTANTS.SESSION_STORAGE.USER,
        JSON.stringify(user)
      );
    }

    // Also store in localStorage (shared across tabs)
    // This allows new tabs to restore auth state from localStorage
    localStorage.setItem(
      APP_CONSTANTS.SESSION_STORAGE.AUTHENTICATED,
      isAuthenticated.toString()
    );
    if (user) {
      localStorage.setItem(
        APP_CONSTANTS.SESSION_STORAGE.USER,
        JSON.stringify(user)
      );
    }

    // console.log("🔍 Session storage set successfully");
  } catch (error) {
    console.error("🔍 Error setting session storage:", error);
  }
};
