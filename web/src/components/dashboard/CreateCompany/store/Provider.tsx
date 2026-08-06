"use client";

import { CreateCompanyManager, useCreateCompanyManager } from "./manager";
import { createContext, useContext } from "react";
import useCreateCompanyStore, { CreateCompanyStore } from "./store";

export interface CreateCompanyContextProps {
  store: CreateCompanyStore;
  manager: CreateCompanyManager;
}

export interface CreateCompanyContextProviderProps {
  children: React.ReactNode;
}

const DashboardCreateCompanyContext = createContext<
  CreateCompanyContextProps | undefined
>(undefined);

export const useDashboardCreateCompanyContext = () => {
  const context = useContext(DashboardCreateCompanyContext);
  if (!context) {
    throw new Error(
      "useDashboardCreateCompanyContext must be used within a DashboardCreateCompanyContextProvider"
    );
  }
  return context;
};

export const DashboardCreateCompanyContextProvider = (
  params: CreateCompanyContextProviderProps
) => {
  const store = useCreateCompanyStore();
  const manager = useCreateCompanyManager(store);

  return (
    <DashboardCreateCompanyContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardCreateCompanyContext.Provider>
  );
};
