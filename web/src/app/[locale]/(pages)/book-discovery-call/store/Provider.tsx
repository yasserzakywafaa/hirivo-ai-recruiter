"use client";

import {
  BookDiscoveryCallManager,
  useBookDiscoveryCallManager,
} from "./manager";
import { createContext, useContext } from "react";
import useBookDiscoveryCallStore, { BookDiscoveryCallStore } from "./store";

export interface BookDiscoveryCallContextProps {
  store: BookDiscoveryCallStore;
  manager: BookDiscoveryCallManager;
}

export interface BookDiscoveryCallContextProviderProps {
  children: React.ReactNode;
}

const BookDiscoveryCallContext = createContext<
  BookDiscoveryCallContextProps | undefined
>(undefined);

export const useBookDiscoveryCallContext = () => {
  const context = useContext(BookDiscoveryCallContext);
  if (!context) {
    throw new Error(
      "useBookDiscoveryCallContext must be used within an BookDiscoveryCallContextProvider"
    );
  }
  return context;
};

export const BookDiscoveryCallContextProvider = (
  params: BookDiscoveryCallContextProviderProps
) => {
  const store = useBookDiscoveryCallStore();
  const manager = useBookDiscoveryCallManager(store);

  return (
    <BookDiscoveryCallContext.Provider value={{ store, manager }}>
      {params.children}
    </BookDiscoveryCallContext.Provider>
  );
};
