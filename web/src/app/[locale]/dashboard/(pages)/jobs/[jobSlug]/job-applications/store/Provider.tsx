"use client";

import {
  DashboardJobApplicationsManager,
  useDashboardJobApplicationsManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardJobApplicationsStore, {
  DashboardJobApplicationsStore,
} from "./store";

export interface DashboardJobApplicationsContextProps {
  store: DashboardJobApplicationsStore;
  manager: DashboardJobApplicationsManager;
}

export interface DashboardJobApplicationsContextProviderProps {
  children: React.ReactNode;
}

const DashboardJobApplicationsContext = createContext<
  DashboardJobApplicationsContextProps | undefined
>(undefined);

export const useDashboardJobApplicationsContext = () => {
  const context = useContext(DashboardJobApplicationsContext);
  if (!context) {
    throw new Error(
      "useDashboardJobApplicationsContext must be used within an DashboardJobApplicationsContextProvider"
    );
  }
  return context;
};

export const DashboardJobApplicationsContextProvider = (
  params: DashboardJobApplicationsContextProviderProps
) => {
  const store = useDashboardJobApplicationsStore();
  const manager = useDashboardJobApplicationsManager(store);

  return (
    <DashboardJobApplicationsContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardJobApplicationsContext.Provider>
  );
};
