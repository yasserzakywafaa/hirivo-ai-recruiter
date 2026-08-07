"use client";

import { usePathname, useRouter } from "next/navigation";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { useCallback } from "react";

export const useChangeLocale = () => {
  const router = useRouter();
  const pathname = usePathname();

  return useCallback(
    (newLocale: string) => {
      const segments = pathname.split("/");
      segments[1] = newLocale;
      const newPath = segments.join("/") || "/";

      if (typeof window !== "undefined") {
        document.documentElement.dir =
          newLocale === LocaleCodeEnum.ARABIC ? "rtl" : "ltr";
        document.documentElement.lang = newLocale;

        const cookieName = APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE;
        const maxAge = 365 * 24 * 60 * 60;
        document.cookie = `${cookieName}=${newLocale};path=/;max-age=${maxAge};SameSite=Lax`;
      }

      router.push(newPath);
    },
    [pathname, router]
  );
};
