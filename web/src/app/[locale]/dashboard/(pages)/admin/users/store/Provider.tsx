"use client";

import {
  DashboardAdminUsersManager,
  useDashboardAdminUsersManager,
} from "./manager";
import { createContext, useContext } from "react";
import useDashboardAdminUsersStore, { DashboardAdminUsersStore } from "./store";

export interface DashboardAdminUsersContextProps {
  store: DashboardAdminUsersStore;
  manager: DashboardAdminUsersManager;
}

export interface DashboardAdminUsersContextProviderProps {
  children: React.ReactNode;
}

const DashboardAdminUsersContext = createContext<
  DashboardAdminUsersContextProps | undefined
>(undefined);

export const useDashboardAdminUsersContext = () => {
  const context = useContext(DashboardAdminUsersContext);
  if (!context) {
    throw new Error(
      "useDashboardAdminUsersContext must be used within an DashboardAdminUsersContextProvider"
    );
  }
  return context;
};

export const DashboardAdminUsersContextProvider = (
  params: DashboardAdminUsersContextProviderProps
) => {
  const store = useDashboardAdminUsersStore();
  const manager = useDashboardAdminUsersManager(store);

  return (
    <DashboardAdminUsersContext.Provider value={{ store, manager }}>
      {params.children}
    </DashboardAdminUsersContext.Provider>
  );
};
