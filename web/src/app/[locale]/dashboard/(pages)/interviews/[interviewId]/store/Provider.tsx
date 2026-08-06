"use client";

import {
  DashboardInterviewManager,
  useDashboardInterviewManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardInterviewStore, { DashboardInterviewStore } from "./store";

export interface DashboardInterviewContextProps {
  store: DashboardInterviewStore;
  manager: DashboardInterviewManager;
}

export interface DashboardInterviewContextProviderProps {
  children: React.ReactNode;
}

const DashboardInterviewContext = createContext<
  DashboardInterviewContextProps | undefined
>(undefined);

export const useDashboardInterviewContext = () => {
  const context = useContext(DashboardInterviewContext);
  if (!context) {
    throw new Error(
      "useDashboardInterviewContext must be used within an DashboardInterviewContextProvider"
    );
  }
  return context;
};

export const DashboardInterviewContextProvider = (
  params: DashboardInterviewContextProviderProps
) => {
  const store = useDashboardInterviewStore();
  const manager = useDashboardInterviewManager(store);

  return (
    <DashboardInterviewContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardInterviewContext.Provider>
  );
};
