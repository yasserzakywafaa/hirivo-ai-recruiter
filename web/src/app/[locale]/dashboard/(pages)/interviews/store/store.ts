"use client";

import {
  DashboardInterviewsInitialState,
  GridInterview,
  getDashboardInterviewsInitialState,
} from "./state";

import { PagingInfo } from "@/src/lib/types/types";
import { SessionInterview } from "@/src/lib/types/interview";
import { useState } from "react";

export interface DashboardInterviewsStore {
  state: DashboardInterviewsInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setInterviews: (interviews: SessionInterview[]) => void;
  setPaging: (paging: PagingInfo) => void;
  setInterviewsWithPaging: (
    interviews: SessionInterview[],
    paging: PagingInfo
  ) => void;
}

const useDashboardInterviewsStore = (): DashboardInterviewsStore => {
  const initialState = getDashboardInterviewsInitialState();
  const [state, setState] =
    useState<DashboardInterviewsInitialState>(initialState);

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

export default useDashboardInterviewsStore;
