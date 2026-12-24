"use client";

import { isValidElement, type ReactNode } from "react";
import { Toaster, toast } from "@yasserzakywafaa/client-core/web/toast";

import { useAppResolvedThemeMode } from "@/src/lib/hooks/useAppResolvedThemeMode";
import { useLocale } from "next-intl";

interface NotificationToast {
  content: ReactNode;
  type?: `${ToastTypes}`;
}

export enum ToastTypes {
  Info = "info",
  Error = "error",
  Success = "success",
  Warning = "warning",
  Default = "default",
}

/** Where toasts appear. Mounted once in AppContentClient, so a toast outlives a page change. */
export const Notification = () => {
  const themeMode = useAppResolvedThemeMode();
  const locale = useLocale();

  return <Toaster theme={themeMode} dir={locale === "ar" ? "rtl" : "ltr"} />;
};

export const Notify = ({
  content,
  type = ToastTypes.Default,
}: NotificationToast) => {
  // Errors can carry anything as their message; it is shown as text, never as HTML.
  const message = isValidElement(content)
    ? content
    : content instanceof Error
      ? content.message
      : String(content ?? "");

  return type === "default" ? toast(message) : toast[type](message);
};
