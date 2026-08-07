import {
  CandidateEvaluation,
  SessionInterview,
  SessionInterviewWithDetails,
} from "../../types/interview";

import { ApiResponse } from "../../types/types";
import END_POINTS from "../../application/shared/endpoints";

export interface InterviewConversation {
  conversationId: string;
  conversationName: string;
  conversationUrl: string;
  callbackUrl: string;
  transcriptId: string;
  evaluationId: string;
  status: TavusApiConversationStatusEnum;
  faceId: string;
  palId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationTranscriptEntry {
  role: "system" | "assistant" | "user";
  content: string;
}

export enum TavusApiConversationStatusEnum {
  active = "active",
  ended = "ended",
}

export const getAllInterviews = async (): Promise<SessionInterview[]> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_ALL_INTERVIEWS,
      { method: "GET" }
    );
    if (response.status !== 200) {
      return [];
    }

    const data: ApiResponse<SessionInterview[]> = await response.json();

    return data.results;
  } catch (error) {
    console.error(`❌ Error fetching interviews conversations:`, error);

    return [];
  }
};

export const getAllPublicInterviews = async (): Promise<SessionInterview[]> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_ALL_PUBLIC_INTERVIEWS,
      { method: "GET" }
    );
    if (response.status !== 200) {
      return [];
    }

    const data: ApiResponse<SessionInterview[]> = await response.json();

    return data.results;
  } catch (error) {
    console.error(`❌ Error fetching interviews conversations:`, error);

    return [];
  }
};

export const getInterviewWithDetailsById = async (
  interviewId: string
): Promise<SessionInterviewWithDetails | null> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_WITH_DETAILS_BY_ID(
        interviewId
      ),
      { method: "GET" }
    );

    if (response.status !== 200) {
      // Interview may exist but transcript/evaluation are not ready yet
      return null;
    }

    const interview: SessionInterviewWithDetails = await response.json();

    return interview;
  } catch (error) {
    console.error(`❌ Error fetching interview with details:`, error);

    return null;
  }
};

export const getInterviewConversationById = async (
  interviewId: string
): Promise<SessionInterview | null> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_BY_ID(interviewId),
      { method: "GET" }
    );

    if (response.status !== 200) {
      return null;
    }

    const interview: SessionInterview = await response.json();

    return interview;
  } catch (error) {
    console.error(`❌ Error fetching interview conversation:`, error);

    return null;
  }
};

export const getConversationTranscriptById = async (
  transcriptId: string
): Promise<ConversationTranscriptEntry[] | null> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_TRANSCRIPT(transcriptId),
      { method: "GET" }
    );

    if (response.status !== 200) {
      return null;
    }

    const transcript: ConversationTranscriptEntry[] = await response.json();

    return transcript;
  } catch (error) {
    console.error(`❌ Error fetching conversation transcript:`, error);
    return null;
  }
};

export const getCandidateEvaluationById = async (
  evaluationId: string
): Promise<CandidateEvaluation | null> => {
  try {
    const response = await fetch(
      END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_EVALUATION(evaluationId),
      { method: "GET" }
    );

    if (response.status !== 200) {
      return null;
    }

    const evaluation: CandidateEvaluation = await response.json();

    return evaluation;
  } catch (error) {
    console.error(`❌ Error fetching candidate evaluation:`, error);
    return null;
  }
};
