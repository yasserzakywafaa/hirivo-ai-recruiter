"use client";

import {
  DashboardAdminInterviewsInitialState,
  GridInterview,
  getDashboardAdminInterviewsInitialState,
} from "./state";

import { PagingInfo } from "@/src/lib/types/types";
import { SessionInterview } from "@/src/lib/types/interview";
import { useState } from "react";

export interface DashboardAdminInterviewsStore {
  state: DashboardAdminInterviewsInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setInterviews: (interviews: SessionInterview[]) => void;
  setPaging: (paging: PagingInfo) => void;
  setInterviewsWithPaging: (
    interviews: SessionInterview[],
    paging: PagingInfo
  ) => void;
}

const useDashboardAdminInterviewsStore = (): DashboardAdminInterviewsStore => {
  const initialState = getDashboardAdminInterviewsInitialState();
  const [state, setState] =
    useState<DashboardAdminInterviewsInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setInterviews = (interviews: GridInterview[]) => {
    setState((prev) => ({
      ...prev,
      interviews,
    }));
  };

  const setPaging = (paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      paging,
    }));
  };

  const setInterviewsWithPaging = (
    interviews: GridInterview[],
    paging: PagingInfo
  ) => {
    setState((prev) => ({
      ...prev,
      interviews,
      paging,
    }));
  };

  return {
    state,
    setIsFetching,
    setInterviews,
    setPaging,
    setInterviewsWithPaging,
  };
};

export default useDashboardAdminInterviewsStore;
