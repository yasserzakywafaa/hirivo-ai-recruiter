"use client";

import { useEffect, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import LoaderLogo from "./Loader/LoaderLogo/LoaderLogo";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { useRouter } from "next/navigation";

interface LocaleHandlerProps {
  currentLocale: string;
  targetLocale: string;
  redirectPath: string;
}

const LocaleHandler = ({
  currentLocale,
  targetLocale,
  redirectPath,
}: LocaleHandlerProps) => {
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (targetLocale && targetLocale !== currentLocale) {
      setIsRedirecting(true);

      // Update HTML attributes immediately
      document.documentElement.lang = targetLocale;
      document.documentElement.dir =
        targetLocale === LocaleCodeEnum.ARABIC ? "rtl" : "ltr";

      // Update cookie
      const cookieName = APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE;
      const maxAge = 365 * 24 * 60 * 60;
      const path = "/";
      const sameSite = "Lax";
      document.cookie = `${cookieName}=${targetLocale};path=${path};max-age=${maxAge};SameSite=${sameSite}`;

      // Navigate to the correct path
      router.replace(redirectPath);
    }
  }, [currentLocale, targetLocale, redirectPath, router]);

  // Show loading while redirecting
  if (isRedirecting) {
    return <LoaderLogo />;
  }

  return null;
};

export default LocaleHandler;
