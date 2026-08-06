"use client";

import {
  DashboardInterviewsManager,
  useDashboardInterviewsManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardInterviewsStore, { DashboardInterviewsStore } from "./store";

export interface DashboardInterviewsContextProps {
  store: DashboardInterviewsStore;
  manager: DashboardInterviewsManager;
}

export interface DashboardInterviewsContextProviderProps {
  children: React.ReactNode;
}

const DashboardInterviewsContext = createContext<
  DashboardInterviewsContextProps | undefined
>(undefined);

export const useDashboardInterviewsContext = () => {
  const context = useContext(DashboardInterviewsContext);
  if (!context) {
    throw new Error(
      "useDashboardInterviewsContext must be used within an DashboardInterviewsContextProvider"
    );
  }
  return context;
};

export const DashboardInterviewsContextProvider = (
  params: DashboardInterviewsContextProviderProps
) => {
  const store = useDashboardInterviewsStore();
  const manager = useDashboardInterviewsManager(store);

  return (
    <DashboardInterviewsContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardInterviewsContext.Provider>
  );
};
