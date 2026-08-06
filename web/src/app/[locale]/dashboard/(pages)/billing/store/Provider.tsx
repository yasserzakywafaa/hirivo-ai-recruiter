"use client";

import { DashboardBillingManager, useDashboardBillingManager } from "./manager";
import { createContext, useContext } from "react";
import useDashboardBillingStore, { DashboardBillingStore } from "./store";

export interface DashboardBillingContextProps {
  store: DashboardBillingStore;
  manager: DashboardBillingManager;
}

export interface DashboardBillingContextProviderProps {
  children: React.ReactNode;
}

const DashboardBillingContext = createContext<
  DashboardBillingContextProps | undefined
>(undefined);

export const useDashboardBillingContext = () => {
  const context = useContext(DashboardBillingContext);
  if (!context) {
    throw new Error(
      "useDashboardBillingContext must be used within an DashboardBillingContextProvider"
    );
  }
  return context;
};

export const DashboardBillingContextProvider = (
  params: DashboardBillingContextProviderProps
) => {
  const store = useDashboardBillingStore();
  const manager = useDashboardBillingManager(store);

  return (
    <DashboardBillingContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardBillingContext.Provider>
  );
};
