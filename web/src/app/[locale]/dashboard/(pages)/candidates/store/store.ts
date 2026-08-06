"use client";

import { Candidate, CandidateWithJobDetails } from "@/src/lib/types/candidate";
import {
  CandidateJobApplications,
  DashboardCandidatesInitialState,
  getDashboardCandidatesInitialState,
} from "./state";

import { PagingInfo } from "@/src/lib/types/types";
import { useState } from "react";

export interface DashboardCandidatesStore {
  state: DashboardCandidatesInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setCandidates: (candidates: CandidateWithJobDetails[]) => void;
  setPaging: (paging: PagingInfo) => void;
  setCandidatesWithPaging: (
    candidates: CandidateWithJobDetails[],
    paging: PagingInfo
  ) => void;
  setCandidate: (candidate: Candidate) => void;
  setCandidateJobApplications: (
    jobApplications: CandidateJobApplications[]
  ) => void;
}

const useDashboardCandidatesStore = (): DashboardCandidatesStore => {
  const initialState = getDashboardCandidatesInitialState();
  const [state, setState] =
    useState<DashboardCandidatesInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setCandidates = (candidates: CandidateWithJobDetails[]) => {
    setState((prev) => ({
      ...prev,
      candidatesWithJobDetails: candidates,
    }));
  };

  const setPaging = (paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      paging,
    }));
  };

  const setCandidatesWithPaging = (
    candidates: CandidateWithJobDetails[],
    paging: PagingInfo
  ) => {
    setState((prev) => ({
      ...prev,
      candidatesWithJobDetails: candidates,
      paging,
    }));
  };

  const setCandidate = (candidate: Candidate) => {
    setState((prev) => ({
      ...prev,
      candidate,
    }));
  };

  const setCandidateJobApplications = (
    jobApplications: CandidateJobApplications[]
  ) => {
    setState((prev) => ({
      ...prev,
      candidateJobApplications: jobApplications,
    }));
  };

  return {
    state,
    setIsFetching,
    setCandidates,
    setPaging,
    setCandidatesWithPaging,
    setCandidate,
    setCandidateJobApplications,
  };
};

export default useDashboardCandidatesStore;
