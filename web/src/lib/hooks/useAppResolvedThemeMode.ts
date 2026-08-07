import { useEffect, useState } from "react";
import {
  getSystemColorScheme,
  resolveThemeMode,
  subscribeSystemColorScheme,
  type ThemeMode,
  type ThemePreference,
} from "@yasserzakywafaa/client-core";

import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useIsMounted } from "./useIsMounted";

export const useResolvedThemeMode = (
  themePreference: ThemePreference
): ThemeMode => {
  const [systemScheme, setSystemScheme] = useState<ThemeMode>(() =>
    getSystemColorScheme()
  );

  useEffect(() => {
    if (themePreference !== "system") {
      return;
    }

    return subscribeSystemColorScheme(setSystemScheme);
  }, [themePreference]);

  return resolveThemeMode(themePreference, systemScheme);
};

/** SSR-safe: returns `light` until mounted to avoid hydration mismatches. */
export const useAppResolvedThemeMode = (): ThemeMode => {
  const mounted = useIsMounted();
  const {
    store: {
      state: { themePreference },
    },
  } = useApplicationContext();
  const resolved = useResolvedThemeMode(themePreference);

  return mounted ? resolved : "light";
};
