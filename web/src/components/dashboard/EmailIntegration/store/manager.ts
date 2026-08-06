"use client";

import {
  DashboardEmailIntegrationProvider,
  getDashboardEmailIntegrationInitialState,
} from "./state";

import { DashboardEmailIntegrationStore } from "./store";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface DashboardEmailIntegrationManager {
  handleOAuthCallback: (
    provider: DashboardEmailIntegrationProvider,
    success: boolean,
    email?: string,
    gmailScopeGranted?: string
  ) => Promise<void>;
  handleGetIntegrationStatus: () => Promise<void>;
}

export const useDashboardEmailIntegrationManager = (
  store: DashboardEmailIntegrationStore
): DashboardEmailIntegrationManager => {
  const t = useTranslations("DASHBOARD.PAGES.INTEGRATIONS.EMAIL_INTEGRATION");
  const {
    store: {
      state: { auth },
    },
    manager: { handleFetchUserInfo },
  } = useApplicationContext();
  const { GMAIL: initialGmailIntegration, OUTLOOK: initialOutlookIntegration } =
    getDashboardEmailIntegrationInitialState();

  const handleOAuthCallback = async (
    provider: DashboardEmailIntegrationProvider,
    success: boolean,
    email?: string,
    gmailScopeGranted?: string
  ): Promise<void> => {
    if (success && email) {
      store.setConnection(
        provider,
        {
          status: "success",
          text: t("CONNECTION_STATUS.CONNECTED_SUCCESS"),
          isConnected: true,
        },
        "connect"
      );
      store.setProvider(provider);

      console.log(
        "✅ Connection successful! You can now send emails from",
        email
      );
    } else {
      const errorText =
        gmailScopeGranted === "false"
          ? t("CONNECTION_STATUS.CONNECTED_ERROR_GMAIL_SCOPE_NOT_GRANTED")
          : t("CONNECTION_STATUS.CONNECTED_ERROR");

      console.error(`❌ ${errorText}`);

      store.setConnection(
        provider,
        {
          status: "error",
          text: errorText,
          isConnected: false,
        },
        "connect"
      );
    }

    try {
      await handleGetIntegrationStatus();
    } catch (error) {
      console.error("Failed to load user integration status:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleGetIntegrationStatus = async (): Promise<void> => {
    if (!auth.user?._id) return;

    try {
      store.setIsFetching(true);

      const user = await handleFetchUserInfo(auth.user?._id);
      const gmailIntegration = user?.integrations?.GMAIL;
      const outlookIntegration = user?.integrations?.OUTLOOK;

      if (gmailIntegration) {
        if (gmailIntegration.isConnected) {
          store.setProvider(DashboardEmailIntegrationProvider.GMAIL);
          store.setGmailIntegration(gmailIntegration);
        }
      } else {
        store.setGmailIntegration(initialGmailIntegration);
      }

      if (outlookIntegration) {
        if (outlookIntegration.isConnected) {
          store.setProvider(DashboardEmailIntegrationProvider.OUTLOOK);
          store.setOutlookIntegration(outlookIntegration);
        }
      } else {
        store.setOutlookIntegration(initialOutlookIntegration);
      }
    } catch (error) {
      console.error("Failed to load user integration status:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    handleOAuthCallback,
    handleGetIntegrationStatus,
  };
};
