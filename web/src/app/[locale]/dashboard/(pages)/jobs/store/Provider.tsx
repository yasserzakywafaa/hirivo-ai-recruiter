"use client";

import { DashboardJobsManager, useDashboardJobsManager } from "./manager";
import { createContext, useContext } from "react";
import useDashboardJobsStore, { DashboardJobsStore } from "./store";

export interface DashboardJobsContextProps {
  store: DashboardJobsStore;
  manager: DashboardJobsManager;
}

export interface DashboardJobsContextProviderProps {
  children: React.ReactNode;
}

const DashboardJobsContext = createContext<
  DashboardJobsContextProps | undefined
>(undefined);

export const useDashboardJobsContext = () => {
  const context = useContext(DashboardJobsContext);
  if (!context) {
    throw new Error(
      "useDashboardJobsContext must be used within an DashboardJobsContextProvider"
    );
  }
  return context;
};

export const DashboardJobsContextProvider = (
  params: DashboardJobsContextProviderProps
) => {
  const store = useDashboardJobsStore();
  const manager = useDashboardJobsManager(store);

  return (
    <DashboardJobsContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardJobsContext.Provider>
  );
};
