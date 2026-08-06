"use client";

import { JobApplicationManager, useJobApplicationManager } from "./manager";
import React, { createContext, useContext } from "react";
import useJobApplicationStore, { JobApplicationStore } from "./store";

export interface JobApplicationContextProps {
  store: JobApplicationStore;
  manager: JobApplicationManager;
}

export interface JobApplicationContextProviderProps {
  children: React.ReactNode;
}

const JobApplicationContext = createContext<
  JobApplicationContextProps | undefined
>(undefined);

export const useJobApplicationContext = () => {
  const context = useContext(JobApplicationContext);
  if (!context) {
    throw new Error(
      "useJobApplicationContext must be used within a JobApplicationContextProvider"
    );
  }
  return context;
};

export const JobApplicationContextProvider = (
  params: JobApplicationContextProviderProps
) => {
  const store = useJobApplicationStore();
  const manager = useJobApplicationManager(store);

  return (
    <JobApplicationContext.Provider value={{ store, manager }}>
      {params.children}
    </JobApplicationContext.Provider>
  );
};
