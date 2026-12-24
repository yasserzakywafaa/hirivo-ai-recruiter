"use client";

import {
  DashboardJobApplicationsInitialState,
  JobApplicationTabEnum,
  getDashboardJobApplicationsInitialState,
} from "./state";
import { Job, JobApplication } from "@/src/lib/types/job";

import { Candidate } from "@/src/lib/types/candidate";
import { JobApplicationFilterType } from "./manager";
import { PagingInfo } from "@/src/lib/types/types";
import { useState } from "react";

export interface DashboardJobApplicationsStore {
  state: DashboardJobApplicationsInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setJob: (job: Job | null) => void;
  setJobApplications: (jobApplications: JobApplication[]) => void;
  setPaging: (paging: PagingInfo) => void;
  setJobApplicationsWithPaging: (
    jobApplications: JobApplication[],
    paging: PagingInfo
  ) => void;
  setJobApplication: (jobApplication: JobApplication) => void;
  /** Puts a changed application in place of the old one, wherever it is shown. */
  replaceJobApplication: (jobApplication: JobApplication) => void;
  setJobApplicationPageTab: (tab: JobApplicationTabEnum) => void;
  setCandidate: (candidate: Candidate | null) => void;
  setCurrentFilter: (filter: JobApplicationFilterType) => void;
}

const useDashboardJobApplicationsStore = (): DashboardJobApplicationsStore => {
  const initialState = getDashboardJobApplicationsInitialState();
  const [state, setState] =
    useState<DashboardJobApplicationsInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setJob = (job: Job | null) => {
    setState((prev) => ({
      ...prev,
      job,
    }));
  };

  const setJobApplications = (jobApplications: JobApplication[]) => {
    setState((prev) => ({
      ...prev,
      jobApplications,
    }));
  };

  const setPaging = (paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      paging,
    }));
  };

  const setJobApplicationsWithPaging = (
    jobApplications: JobApplication[],
    paging: PagingInfo
  ) => {
    setState((prev) => ({
      ...prev,
      jobApplications,
      paging,
    }));
  };

  const setJobApplication = (jobApplication: JobApplication) => {
    setState((prev) => ({
      ...prev,
      jobApplicationPage: {
        ...prev.jobApplicationPage,
        jobApplication,
      },
    }));
  };

  const replaceJobApplication = (jobApplication: JobApplication) => {
    setState((prev) => ({
      ...prev,
      jobApplications: prev.jobApplications.map((item) =>
        item._id === jobApplication._id ? jobApplication : item
      ),
      jobApplicationPage: {
        ...prev.jobApplicationPage,
        jobApplication:
          prev.jobApplicationPage.jobApplication._id === jobApplication._id
            ? jobApplication
            : prev.jobApplicationPage.jobApplication,
      },
    }));
  };

  const setCandidate = (candidate: Candidate | null) => {
    setState((prev) => ({
      ...prev,
      jobApplicationPage: { ...prev.jobApplicationPage, candidate },
    }));
  };

  const setJobApplicationPageTab = (tab: JobApplicationTabEnum) => {
    setState((prev) => ({
      ...prev,
      jobApplicationPage: { ...prev.jobApplicationPage, tab },
    }));
  };

  const setCurrentFilter = (filter: JobApplicationFilterType) => {
    setState((prev) => ({
      ...prev,
      currentFilter: filter,
    }));
  };

  return {
    state,
    setIsFetching,
    setJob,
    setJobApplications,
    setPaging,
    setJobApplicationsWithPaging,
    setJobApplication,
    replaceJobApplication,
    setJobApplicationPageTab,
    setCandidate,
    setCurrentFilter,
  };
};

export default useDashboardJobApplicationsStore;
