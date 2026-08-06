"use client";

import {
  Candidate,
  JobApplicationInitialState,
  ValidationErrors,
  getJobApplicationInitialState,
} from "./state";

import { Company } from "@/src/lib/types/company";
import { Job } from "@/src/lib/types/job";
import { useState } from "react";

export interface JobApplicationStore {
  state: JobApplicationInitialState;
  updateCandidateField: (field: keyof Candidate, value: any) => void;
  updateCandidate: (candidate: Partial<Candidate>) => void;
  setErrors: (errors: ValidationErrors) => void;
  clearError: (field: string) => void;
  setCompany: (company: Company) => void;
  setJob: (job: Job) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  resetForm: () => void;
  setIsJobApplicationSubmitted: (isJobApplicationSubmitted: boolean) => void;
}

const useJobApplicationStore = (): JobApplicationStore => {
  const [state, setState] = useState<JobApplicationInitialState>(
    getJobApplicationInitialState()
  );

  const updateCandidateField = (field: keyof Candidate, value: any) => {
    setState((prevState) => ({
      ...prevState,
      candidate: {
        ...prevState.candidate,
        [field]: value,
      },
    }));
  };

  const updateCandidate = (candidate: Partial<Candidate>) => {
    setState((prevState) => ({
      ...prevState,
      candidate: {
        ...prevState.candidate,
        ...candidate,
      },
    }));
  };

  const setErrors = (errors: ValidationErrors) => {
    setState((prevState) => ({
      ...prevState,
      errors,
    }));
  };

  const clearError = (field: string) => {
    setState((prevState) => ({
      ...prevState,
      errors: {
        ...prevState.errors,
        [field]: "",
      },
    }));
  };

  const setCompany = (company: Company) => {
    setState((prevState) => ({
      ...prevState,
      company,
    }));
  };

  const setJob = (job: Job) => {
    setState((prevState) => ({
      ...prevState,
      job,
    }));
  };

  const setIsSubmitting = (isSubmitting: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isSubmitting,
    }));
  };

  const setIsLoading = (isLoading: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isLoading,
    }));
  };

  const resetForm = () => {
    setState(getJobApplicationInitialState());
  };

  const setIsJobApplicationSubmitted = (isJobApplicationSubmitted: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isJobApplicationSubmitted,
    }));
  };

  return {
    state,
    updateCandidateField,
    updateCandidate,
    setErrors,
    clearError,
    setCompany,
    setJob,
    setIsSubmitting,
    setIsLoading,
    resetForm,
    setIsJobApplicationSubmitted,
  };
};

export default useJobApplicationStore;
