"use client";

import { DashboardMenuManager, useDashboardMenuManager } from "./manager";
import { createContext, useContext } from "react";
import useDashboardMenuStore, { DashboardMenuStore } from "./store";

export interface DashboardMenuContextProps {
  store: DashboardMenuStore;
  manager: DashboardMenuManager;
}

export interface DashboardMenuContextProviderProps {
  children: React.ReactNode;
}

const DashboardMenuContext = createContext<
  DashboardMenuContextProps | undefined
>(undefined);

export const useDashboardMenuContext = () => {
  const context = useContext(DashboardMenuContext);
  if (!context) {
    throw new Error(
      "useDashboardMenuContext must be used within an DashboardMenuContextProvider"
    );
  }
  return context;
};

export const DashboardMenuContextProvider = (
  params: DashboardMenuContextProviderProps
) => {
  const store = useDashboardMenuStore();
  const manager = useDashboardMenuManager(store);

  return (
    <DashboardMenuContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardMenuContext.Provider>
  );
};
