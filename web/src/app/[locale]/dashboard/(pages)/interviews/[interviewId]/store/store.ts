"use client";

import {
  CandidateEvaluation,
  InterviewTabEnum,
  SessionInterview,
} from "@/src/lib/types/interview";
import {
  DashboardInterviewInitialState,
  getDashboardInterviewInitialState,
} from "./state";

import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import { JobApplication } from "@/src/lib/types/job";
import { useState } from "react";

export interface DashboardInterviewStore {
  state: DashboardInterviewInitialState;
  setIsFetching: (isFetching: boolean) => void;
  /** Shows an interview, without anything of the previous one. */
  openInterview: (interview: SessionInterview) => void;
  setPageTab: (pageTab: InterviewTabEnum) => void;
  setTranscript: (transcript: ConversationTranscriptEntry[]) => void;
  setEvaluation: (evaluation: CandidateEvaluation) => void;
  setJobApplication: (jobApplication: JobApplication) => void;
}

const useDashboardInterviewStore = (): DashboardInterviewStore => {
  const initialState = getDashboardInterviewInitialState();
  const [state, setState] =
    useState<DashboardInterviewInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setPageTab = (pageTab: InterviewTabEnum) => {
    setState((prev) => ({
      ...prev,
      pageTab,
    }));
  };

  const openInterview = (interview: SessionInterview) => {
    setState((prev) => ({
      ...prev,
      interview,
      transcript: undefined,
      evaluation: undefined,
      jobApplication: undefined,
    }));
  };

  const setTranscript = (transcript: ConversationTranscriptEntry[]) => {
    setState((prev) => ({
      ...prev,
      transcript,
    }));
  };

  const setEvaluation = (evaluation: CandidateEvaluation) => {
    setState((prev) => ({
      ...prev,
      evaluation,
    }));
  };

  const setJobApplication = (jobApplication: JobApplication) => {
    setState((prev) => ({
      ...prev,
      jobApplication,
    }));
  };

  return {
    state,
    setIsFetching,
    openInterview,
    setPageTab,
    setTranscript,
    setEvaluation,
    setJobApplication,
  };
};

export default useDashboardInterviewStore;
