import {
  CandidateEvaluation,
  InterviewTabEnum,
  SessionInterview,
} from "@/src/lib/types/interview";

import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import { JobApplication } from "@/src/lib/types/job";

export interface DashboardInterviewInitialState {
  isFetching: boolean;
  interview: SessionInterview | undefined;
  transcript: ConversationTranscriptEntry[] | undefined;
  evaluation: CandidateEvaluation | undefined;
  pageTab: InterviewTabEnum;
  jobApplication: JobApplication | undefined;
}

export const getDashboardInterviewInitialState =
  (): DashboardInterviewInitialState => {
    return {
      isFetching: false,
      interview: undefined,
      transcript: undefined,
      evaluation: undefined,
      pageTab: InterviewTabEnum.Candidate,
      jobApplication: undefined,
    };
  };
