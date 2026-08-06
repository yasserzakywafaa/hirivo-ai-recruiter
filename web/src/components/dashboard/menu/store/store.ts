"use client";

import {
  DashboardMenuInitialState,
  getDashboardMenuInitialState,
} from "./state";

import { Company } from "@/src/lib/types/company";
import { User } from "@/src/lib/types/user";
import { useState } from "react";

export interface DashboardMenuStore {
  state: DashboardMenuInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setCompany: (company: Company | null) => void;
  setUser: (user: User) => void;
}

const useDashboardMenuStore = (): DashboardMenuStore => {
  const initialState = getDashboardMenuInitialState();
  const [state, setState] = useState<DashboardMenuInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setCompany = (company: Company | null) => {
    setState((prev) => ({
      ...prev,
      company,
    }));
  };

  const setUser = (user: User) => {
    setState((prev) => ({
      ...prev,
      user,
    }));
  };

  return {
    state,
    setIsFetching,
    setCompany,
    setUser,
  };
};

export default useDashboardMenuStore;
