"use client";

import {
  DashboardAdminJobsManager,
  useDashboardAdminJobsManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardAdminJobsStore, { DashboardAdminJobsStore } from "./store";

export interface DashboardAdminJobsContextProps {
  store: DashboardAdminJobsStore;
  manager: DashboardAdminJobsManager;
}

export interface DashboardAdminJobsContextProviderProps {
  children: React.ReactNode;
}

const DashboardAdminJobsContext = createContext<
  DashboardAdminJobsContextProps | undefined
>(undefined);

export const useDashboardAdminJobsContext = () => {
  const context = useContext(DashboardAdminJobsContext);
  if (!context) {
    throw new Error(
      "useDashboardAdminJobsContext must be used within an DashboardAdminJobsContextProvider"
    );
  }
  return context;
};

export const DashboardAdminJobsContextProvider = (
  params: DashboardAdminJobsContextProviderProps
) => {
  const store = useDashboardAdminJobsStore();
  const manager = useDashboardAdminJobsManager(store);

  return (
    <DashboardAdminJobsContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardAdminJobsContext.Provider>
  );
};
