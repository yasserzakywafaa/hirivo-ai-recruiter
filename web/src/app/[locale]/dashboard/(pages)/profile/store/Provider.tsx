"use client";

import {
  ProfileManager,
  useProfileManager as useDashboardProfileManager,
} from "./manager";
import React, { createContext, useContext } from "react";
import useDashboardProfileStore, { ProfileStore } from "./store";

type DashboardProfileContextProps = {
  store: ProfileStore;
  manager: ProfileManager;
};

type DashboardProfileContextProviderProps = { children: React.ReactNode };

const DashboardProfileContext = createContext<
  DashboardProfileContextProps | undefined
>(undefined);

export const useDashboardProfileContext = () => {
  const context = useContext(DashboardProfileContext);
  if (!context) {
    throw new Error(
      "useDashboardProfileContext must be used within a DashboardProfileContextProvider"
    );
  }
  return context;
};

export const DashboardProfileContextProvider = (
  params: DashboardProfileContextProviderProps
) => {
  const store = useDashboardProfileStore();
  const manager = useDashboardProfileManager(store);

  return (
    <DashboardProfileContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardProfileContext.Provider>
  );
};
