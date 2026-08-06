"use client";

import {
  DashboardAdminInterviewsManager,
  useDashboardAdminInterviewsManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardAdminInterviewsStore, {
  DashboardAdminInterviewsStore,
} from "./store";

export interface DashboardAdminInterviewsContextProps {
  store: DashboardAdminInterviewsStore;
  manager: DashboardAdminInterviewsManager;
}

export interface DashboardAdminInterviewsContextProviderProps {
  children: React.ReactNode;
}

const DashboardAdminInterviewsContext = createContext<
  DashboardAdminInterviewsContextProps | undefined
>(undefined);

export const useDashboardAdminInterviewsContext = () => {
  const context = useContext(DashboardAdminInterviewsContext);
  if (!context) {
    throw new Error(
      "useDashboardAdminInterviewsContext must be used within an DashboardAdminInterviewsContextProvider"
    );
  }
  return context;
};

export const DashboardAdminInterviewsContextProvider = (
  params: DashboardAdminInterviewsContextProviderProps
) => {
  const store = useDashboardAdminInterviewsStore();
  const manager = useDashboardAdminInterviewsManager(store);

  return (
    <DashboardAdminInterviewsContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardAdminInterviewsContext.Provider>
  );
};
