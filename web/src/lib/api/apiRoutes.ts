import APP_CONSTANTS from "../application/shared/app_constants";

export const NEXT_API_ROUTES = {
  // Relative URLs (for client components)
  RELATIVE: {
    INTERVIEW: {
      GET_ALL_INTERVIEWS: "/api/interviews",
      GET_INTERVIEW_BY_ID: (conversationId: string) =>
        `/api/interviews/${conversationId}`,
      GET_CONVERSATION_TRANSCRIPT: (transcriptId: string) =>
        `/api/interviews/transcript/${transcriptId}`,
      GET_CONVERSATION_EVALUATION: (evaluationId: string) =>
        `/api/interviews/evaluation/${evaluationId}`,
    },
  },
  // Absolute URLs (for server components)
  ABSOLUTE: {
    INTERVIEW: {
      GET_ALL_INTERVIEWS: `${APP_CONSTANTS.MAIN_URL}/api/interviews`,
      GET_INTERVIEW_BY_ID: (interviewId: string) =>
        `${APP_CONSTANTS.MAIN_URL}/api/interviews/${interviewId}`,
      GET_INTERVIEW_WITH_DETAILS_BY_ID: (interviewId: string) =>
        `${APP_CONSTANTS.MAIN_URL}/api/interviews/${interviewId}/details`,
      GET_CONVERSATION_TRANSCRIPT: (transcriptId: string) =>
        `${APP_CONSTANTS.MAIN_URL}/api/interviews/transcript/${transcriptId}`,
      GET_CONVERSATION_EVALUATION: (evaluationId: string) =>
        `${APP_CONSTANTS.MAIN_URL}/api/interviews/evaluation/${evaluationId}`,
    },
  },
};
