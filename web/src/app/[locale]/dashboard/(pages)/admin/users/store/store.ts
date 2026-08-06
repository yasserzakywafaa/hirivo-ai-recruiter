"use client";

import {
  DashboardAdminUsersInitialState,
  UserWithCompanyAndJobsCount,
  getDashboardAdminUsersInitialState,
} from "./state";

import { PagingInfo } from "@/src/lib/types/types";
import { useState } from "react";

export interface DashboardAdminUsersStore {
  state: DashboardAdminUsersInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setUsers: (users: UserWithCompanyAndJobsCount[]) => void;
  setPaging: (paging: PagingInfo) => void;
}

const useDashboardAdminUsersStore = (): DashboardAdminUsersStore => {
  const initialState = getDashboardAdminUsersInitialState();
  const [state, setState] =
    useState<DashboardAdminUsersInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setUsers = (users: UserWithCompanyAndJobsCount[]) => {
    setState((prev) => ({
      ...prev,
      users,
    }));
  };

  const setPaging = (paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      paging,
    }));
  };

  return {
    state,
    setIsFetching,
    setUsers,
    setPaging,
  };
};

export default useDashboardAdminUsersStore;
