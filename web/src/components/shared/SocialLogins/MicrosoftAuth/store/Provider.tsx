"use client";

import { MicrosoftAuthManager, useMicrosoftAuthManager } from "./manager";
import React, {
  FC,
  PropsWithChildren,
  ReactNode,
  createContext,
  useContext,
} from "react";
import useMicrosoftAuthStore, { MicrosoftAuthStore } from "./store";

export interface MicrosoftAuthContextProps {
  store: MicrosoftAuthStore;
  manager: MicrosoftAuthManager;
}

export interface MicrosoftAuthContextProviderProps {
  children: ReactNode;
}

const MicrosoftAuthContext = createContext<
  MicrosoftAuthContextProps | undefined
>(undefined);

export const useMicrosoftAuthContext = () => {
  const context = useContext(MicrosoftAuthContext);
  if (!context) {
    throw new Error(
      "useMicrosoftAuthContext must be used within an MicrosoftAuthProvider"
    );
  }
  return context;
};

export const MicrosoftAuthContextProvider = (
  params: MicrosoftAuthContextProviderProps
) => {
  const store = useMicrosoftAuthStore();
  const manager = useMicrosoftAuthManager(store);

  return (
    <MicrosoftAuthContext.Provider value={{ store, manager }}>
      {params.children}
    </MicrosoftAuthContext.Provider>
  );
};

export const AppWithMicrosoftAuthContextProvider: FC<PropsWithChildren> = ({
  children,
}) => <MicrosoftAuthContextProvider>{children}</MicrosoftAuthContextProvider>;
