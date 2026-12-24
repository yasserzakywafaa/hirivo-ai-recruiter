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
  /**
   * Loads an interview's page: resolves once the interview is there, the rest
   * follows. Nothing is stored once `isCurrent()` is false (the user has left it).
   */
  setUp: (interviewId: string, isCurrent: () => boolean) => Promise<void>;
}

export const useDashboardInterviewManager = (
  store: DashboardInterviewStore
): DashboardInterviewManager => {
  const setUp = async (
    interviewId: string,
    isCurrent: () => boolean
  ): Promise<void> => {
    store.setIsFetching(true);

    try {
      const { data: interview } = await axiosInstance.get<SessionInterview>(
        END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_BY_ID(interviewId)
      );
      if (!isCurrent()) return;
      if (!interview) throw new Error("Interview not found");

      // Also clears what the previous interview left behind.
      store.openInterview(interview);
      void fetchInterviewDetails(interview, isCurrent);
    } catch (error) {
      if (isCurrent()) store.setIsFetching(false);
      throw error;
    }
  };

  /** Transcript, evaluation and application, each shown as soon as it is there. */
  const fetchInterviewDetails = async (
    interview: SessionInterview,
    isCurrent: () => boolean
  ): Promise<void> => {
    const { transcriptId, evaluationId, jobApplicationId } = interview;

    const load = async <T>(url: string, setData: (data: T) => void) => {
      const response: AxiosResponse<T> = await axiosInstance.get(url);
      if (isCurrent()) setData(response.data);
    };

    const { RESULTS } = END_POINTS.INTERVIEW;
    const { JOB_APPLICATIONS } = END_POINTS.JOB;

    await Promise.allSettled([
      transcriptId &&
        load<ConversationTranscriptEntry[]>(
          RESULTS.GET_CONVERSATION_TRANSCRIPT(transcriptId),
          store.setTranscript
        ),
      evaluationId &&
        load<CandidateEvaluation>(
          RESULTS.GET_CONVERSATION_EVALUATION(evaluationId),
          store.setEvaluation
        ),
      jobApplicationId &&
        load<ApiResponse<JobApplication>>(
          JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(jobApplicationId),
          ({ results }) => store.setJobApplication(results)
        ),
    ]);

    if (isCurrent()) store.setIsFetching(false);
  };

  return {
    setUp,
  };
};
