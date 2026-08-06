"use client";

import {
  DashboardEmailIntegrationManager,
  useDashboardEmailIntegrationManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardEmailIntegrationStore, {
  DashboardEmailIntegrationStore,
} from "./store";

export interface DashboardEmailIntegrationContextProps {
  store: DashboardEmailIntegrationStore;
  manager: DashboardEmailIntegrationManager;
}

export interface DashboardEmailIntegrationContextProviderProps {
  children: React.ReactNode;
}

const DashboardEmailIntegrationContext = createContext<
  DashboardEmailIntegrationContextProps | undefined
>(undefined);

export const useDashboardEmailIntegrationContext = () => {
  const context = useContext(DashboardEmailIntegrationContext);
  if (!context) {
    throw new Error(
      "useDashboardEmailIntegrationContext must be used within a DashboardEmailIntegrationContextProvider"
    );
  }
  return context;
};

export const DashboardEmailIntegrationContextProvider = (
  params: DashboardEmailIntegrationContextProviderProps
) => {
  const store = useDashboardEmailIntegrationStore();
  const manager = useDashboardEmailIntegrationManager(store);

  return (
    <DashboardEmailIntegrationContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardEmailIntegrationContext.Provider>
  );
};
