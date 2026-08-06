"use client";

import {
  DashboardEmailIntegrationConnection,
  DashboardEmailIntegrationProvider,
  DashboardEmailIntegrationState,
  getDashboardEmailIntegrationInitialState,
} from "./state";
import { GoogleIntegration, OutlookIntegration } from "@/src/lib/types/types";

import { useState } from "react";

export interface DashboardEmailIntegrationStore {
  state: DashboardEmailIntegrationState;
  setIsFetching: (isFetching: boolean) => void;
  setProvider: (provider: DashboardEmailIntegrationProvider | null) => void;
  setGmailIntegration: (
    gmailIntegration: GoogleIntegration | undefined
  ) => void;
  setOutlookIntegration: (outlookIntegration: OutlookIntegration) => void;
  setConnection: (
    provider: DashboardEmailIntegrationProvider,
    connection: DashboardEmailIntegrationConnection,
    actionType: "connect" | "disconnect"
  ) => void;
  resetIntegration: (provider: DashboardEmailIntegrationProvider) => void;
}

const useDashboardEmailIntegrationStore =
  (): DashboardEmailIntegrationStore => {
    const [state, setState] = useState<DashboardEmailIntegrationState>(
      getDashboardEmailIntegrationInitialState()
    );

    const setIsFetching = (isFetching: boolean) => {
      setState((prevState) => ({
        ...prevState,
        isFetching,
      }));
    };

    const setProvider = (
      provider: DashboardEmailIntegrationProvider | null
    ) => {
      setState((prevState) => ({
        ...prevState,
        provider,
      }));
    };

    const setGmailIntegration = (gmailIntegration: GoogleIntegration) => {
      setState((prevState) => ({
        ...prevState,
        GMAIL: gmailIntegration,
      }));
    };

    const setOutlookIntegration = (outlookIntegration: OutlookIntegration) => {
      setState((prevState) => ({
        ...prevState,
        OUTLOOK: outlookIntegration,
      }));
    };

    const setConnection = (
      provider: DashboardEmailIntegrationProvider,
      connection: DashboardEmailIntegrationConnection,
      actionType: "connect" | "disconnect"
    ) => {
      const isActionConnect = actionType === "connect";
      const isActionDisconnect = actionType === "disconnect";

      setState((prevState) => {
        switch (true) {
          case isActionConnect:
            return {
              ...prevState,
              connection: {
                ...prevState.connection,
                [provider]: {
                  ...connection,
                },
              },
            };
          case isActionDisconnect:
            return {
              ...prevState,
              connection: {
                ...prevState.connection,
                [provider]: {
                  ...connection,
                },
              },
            };
          default:
            return {
              ...prevState,
              connection: {
                ...prevState.connection,
                [provider]: {
                  ...connection,
                },
              },
            };
        }
      });
    };

    const resetIntegration = (provider: DashboardEmailIntegrationProvider) => {
      const initialState = getDashboardEmailIntegrationInitialState();
      setState((prevState) => {
        return {
          ...prevState,
          [provider]: initialState[provider],
        };
      });
    };

    return {
      state,
      setIsFetching,
      setProvider,
      setGmailIntegration,
      setOutlookIntegration,
      setConnection,
      resetIntegration,
    };
  };

export default useDashboardEmailIntegrationStore;
