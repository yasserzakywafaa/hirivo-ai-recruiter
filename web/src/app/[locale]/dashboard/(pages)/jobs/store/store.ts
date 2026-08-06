"use client";

import {
  DashboardJobsInitialState,
  getDashboardJobsInitialState,
} from "./state";

import { Job } from "@/src/lib/types/job";
import { PagingInfo } from "@/src/lib/types/types";
import useJobFormStaticOptions from "../features/getFormMockedData";
import { useState } from "react";

export interface DashboardJobsStore {
  state: DashboardJobsInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setJobs: (jobs: Job[]) => void;
  setJob: (job: Job) => void;
  setPaging: (paging: PagingInfo) => void;
  setJobsWithPaging: (jobs: Job[], paging: PagingInfo) => void;
  setIncludedFields: (job: Job) => void;
}

const useDashboardJobsStore = (): DashboardJobsStore => {
  const {
    jobTypes,
    seniorityLevels,
    urgencyOptions,
    technologiesList,
    currencies,
    timezones,
  } = useJobFormStaticOptions();
  const initialState = getDashboardJobsInitialState({
    jobTypes,
    seniorityLevels,
    urgencyOptions,
    technologiesList,
    currencies,
    timezones,
  });
  const [state, setState] = useState<DashboardJobsInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setJobs = (jobs: Job[]) => {
    setState((prev) => ({
      ...prev,
      jobs,
    }));
  };

  const setJob = (job: Job) => {
    setState((prev) => ({
      ...prev,
      job,
      isFetching: false,
    }));
  };

  const setIncludedFields = (job: Job) => {
    setState((prev) => ({
      ...prev,
      includedFields: {
        ...prev.includedFields,
        ...Object.fromEntries(
          Object.entries(job.jobParams).map(([key, value]) => [key, true])
        ),
      },
    }));
  };

  const setPaging = (paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      paging,
    }));
  };

  const setJobsWithPaging = (jobs: Job[], paging: PagingInfo) => {
    setState((prev) => ({
      ...prev,
      jobs,
      paging,
    }));
  };

  return {
    state,
    setIsFetching,
    setJobs,
    setJob,
    setIncludedFields,
    setPaging,
    setJobsWithPaging,
  };
};

export default useDashboardJobsStore;
