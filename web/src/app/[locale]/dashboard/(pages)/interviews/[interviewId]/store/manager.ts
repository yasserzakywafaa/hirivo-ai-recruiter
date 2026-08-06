import {
  CandidateEvaluation,
  SessionInterview,
} from "@/src/lib/types/interview";

import { ApiResponse } from "@/src/lib/types/types";
import { AxiosResponse } from "axios";
import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import { DashboardInterviewStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { JobApplication } from "@/src/lib/types/job";
import axiosInstance from "@/src/lib/api/axiosInstance";

export interface DashboardInterviewManager {
  setUp: (interviewId: string) => void;
  fetchInterviewById: (interviewId: string) => Promise<SessionInterview>;
}

export const useDashboardInterviewManager = (
  store: DashboardInterviewStore
): DashboardInterviewManager => {
  const setUp = async (interviewId: string): Promise<void> => {
    try {
      store.setIsFetching(true);

      const interview = await fetchInterviewById(interviewId);

      if (interview.transcriptId) {
        await fetchInterviewTranscript(interview.transcriptId);
      }

      if (interview.evaluationId) {
        await fetchInterviewEvaluation(interview.evaluationId);
      }

      if (interview.jobApplicationId) {
        await fetchInterviewJobApplication(interview.jobApplicationId);
      }
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchInterviewById = async (
    interviewId: string
  ): Promise<SessionInterview> => {
    try {
      const interviewResponse = await axiosInstance.get<SessionInterview>(
        END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_BY_ID(interviewId)
      );

      store.setInterview(interviewResponse.data);

      return interviewResponse.data;
    } catch (error) {
      throw error;
    }
  };

  const fetchInterviewTranscript = async (
    transcriptId: string
  ): Promise<ConversationTranscriptEntry[] | null> => {
    try {
      const transcriptResponse: AxiosResponse<ConversationTranscriptEntry[]> =
        await axiosInstance.get(
          END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_TRANSCRIPT(transcriptId)
        );

      store.setTranscript(transcriptResponse.data);

      return transcriptResponse.data;
    } catch (error) {
      throw error;
    }
  };

  const fetchInterviewEvaluation = async (
    evaluationId: string
  ): Promise<CandidateEvaluation | null> => {
    try {
      const evaluationResponse: AxiosResponse<CandidateEvaluation> =
        await axiosInstance.get(
          END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_EVALUATION(evaluationId)
        );

      store.setEvaluation(evaluationResponse.data);

      return evaluationResponse.data;
    } catch (error) {
      throw error;
    }
  };

  const fetchInterviewJobApplication = async (
    jobApplicationId: string
  ): Promise<JobApplication | null> => {
    try {
      const jobApplicationResponse: AxiosResponse<ApiResponse<JobApplication>> =
        await axiosInstance.get(
          END_POINTS.JOB.JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(
            jobApplicationId
          )
        );

      store.setJobApplication(jobApplicationResponse.data.results);

      return jobApplicationResponse.data.results;
    } catch (error) {
      throw error;
    }
  };

  return {
    setUp,
    fetchInterviewById,
  };
};
