"use client";

import {
  DashboardCandidatesManager,
  useDashboardCandidatesManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardCandidatesStore, { DashboardCandidatesStore } from "./store";

export interface DashboardCandidatesContextProps {
  store: DashboardCandidatesStore;
  manager: DashboardCandidatesManager;
}

export interface DashboardCandidatesContextProviderProps {
  children: React.ReactNode;
}

const DashboardCandidatesContext = createContext<
  DashboardCandidatesContextProps | undefined
>(undefined);

export const useDashboardCandidatesContext = () => {
  const context = useContext(DashboardCandidatesContext);
  if (!context) {
    throw new Error(
      "useDashboardInterviewsContext must be used within an DashboardInterviewsContextProvider"
    );
  }
  return context;
};

export const DashboardCandidatesContextProvider = (
  params: DashboardCandidatesContextProviderProps
) => {
  const store = useDashboardCandidatesStore();
  const manager = useDashboardCandidatesManager(store);

  return (
    <DashboardCandidatesContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardCandidatesContext.Provider>
  );
};
