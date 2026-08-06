import {
  GoogleIntegration,
  IntegrationsEnum,
  OutlookIntegration,
} from "@/src/lib/types/types";

export enum DashboardEmailIntegrationProvider {
  GMAIL = "GMAIL",
  OUTLOOK = "OUTLOOK",
}

export interface DashboardEmailIntegrationConnection {
  status: "success" | "error" | undefined;
  text: string;
  isConnected: boolean;
}

export interface DashboardEmailIntegrationState {
  provider: DashboardEmailIntegrationProvider | null;
  isFetching: boolean;
  connection: {
    GMAIL: DashboardEmailIntegrationConnection;
    OUTLOOK: DashboardEmailIntegrationConnection;
  };
  GMAIL: GoogleIntegration;
  OUTLOOK: OutlookIntegration;
}

export const getDashboardEmailIntegrationInitialState =
  (): DashboardEmailIntegrationState => ({
    provider: null,
    isFetching: false,
    connection: {
      GMAIL: {
        status: undefined,
        text: "",
        isConnected: false,
      },
      OUTLOOK: {
        status: undefined,
        text: "",
        isConnected: false,
      },
    },
    GMAIL: {
      name: IntegrationsEnum.GMAIL,
      isConnected: false,
      connectedEmail: "",
      accountName: {
        givenName: "",
        familyName: "",
      },
      connectedAt: new Date(),
    },
    OUTLOOK: {
      name: IntegrationsEnum.OUTLOOK,
      isConnected: false,
      connectedEmail: "",
      accountName: {
        givenName: "",
        familyName: "",
      },
      connectedAt: new Date(),
    },
  });
