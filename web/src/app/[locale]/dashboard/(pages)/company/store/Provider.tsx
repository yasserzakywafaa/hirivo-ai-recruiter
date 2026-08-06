"use client";

import { DashboardCompanyManager, useDashboardCompanyManager } from "./manager";
import { createContext, useContext } from "react";
import useDashboardCompanyStore, { DashboardCompanyStore } from "./store";

export interface DashboardCompanyContextProps {
  store: DashboardCompanyStore;
  manager: DashboardCompanyManager;
}

export interface DashboardCompanyContextProviderProps {
  children: React.ReactNode;
}

const DashboardCompanyContext = createContext<
  DashboardCompanyContextProps | undefined
>(undefined);

export const useDashboardCompanyContext = () => {
  const context = useContext(DashboardCompanyContext);
  if (!context) {
    throw new Error(
      "useDashboardCompanyContext must be used within an DashboardCompanyContextProvider"
    );
  }
  return context;
};

export const DashboardCompanyContextProvider = (
  params: DashboardCompanyContextProviderProps
) => {
  const store = useDashboardCompanyStore();
  const manager = useDashboardCompanyManager(store);

  return (
    <DashboardCompanyContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardCompanyContext.Provider>
  );
};
