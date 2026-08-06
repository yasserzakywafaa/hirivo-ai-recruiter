"use client";

import { DemoManager, useDemoManager } from "./manager";
import { createContext, useContext } from "react";
import useDemoStore, { DemoStore } from "./store";

export interface DemoContextProps {
  store: DemoStore;
  manager: DemoManager;
}

export interface DemoContextProviderProps {
  children: React.ReactNode;
}

const DemoContext = createContext<DemoContextProps | undefined>(undefined);

export const useDemoContext = () => {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error(
      "useDemoContext must be used within an DemoContextProvider"
    );
  }
  return context;
};

export const DemoContextProvider = (params: DemoContextProviderProps) => {
  const store = useDemoStore();
  const manager = useDemoManager(store);

  return (
    <DemoContext.Provider value={{ store, manager }}>
      {params.children}
    </DemoContext.Provider>
  );
};
