import { ConversationTranscriptEntry } from "../api/(services)/interviewConversations";
import { LocaleCodeEnum } from "./locales";
import { SupportedLanguages } from "./languages";

export interface SessionInterview {
  _id: string;
  date: Date;
  interviewId: string | undefined;
  jobId: string | undefined;
  candidateId: string | undefined;
  jobApplicationId: string | undefined;
  companyId: string | undefined;
  transcriptId: string | undefined;
  perceptionAnalysisId: string | undefined;
  evaluationId: string | undefined;
  jobDetails: JobDetails;
  candidateInfo: CandidateInfo;
  candidateRelevancy?: CandidateRelevancy;
  videoInterview: VideoInterview;
  customTavusConfig?: CustomTavusConfig;
  locale: LocaleCodeEnum;
}

export interface SessionInterviewWithDetails extends SessionInterview {
  transcript: ConversationTranscriptEntry[];
  evaluation: CandidateEvaluation;
}

export interface CustomTavusConfig {
  replicaName?: string;
  personaName?: string;
  replicaId?: string;
  personaId?: string;
  useDynamicConfig: boolean;
}

export interface JobDetails {
  jobTitle: string;
  jobDescription: string;
  jobSlug: string;
  interviewLanguage?: SupportedLanguages;
}

export interface CandidateInfo {
  firstName: string;
  lastName: string;
  resume: Blob | string;
  resumeParsedText: string;
}

export interface CandidateRelevancy {
  isRelevant: boolean | undefined;
  relevancyReason: string;
  relevantCandidate: RelevantCandidate;
}

export interface RelevantCandidate {
  noticePeriod: string;
  expectedSalary: string;
  timeZone: string;
  workMode: string;
}

export interface RelevancyCheck {
  isRelevant: boolean;
  reason: string;
  score: number;
}

export interface VideoInterview {
  isStarted: boolean;
  isCompleted: boolean;
  conversation: VideoInterviewConversation | undefined;
  transcriptId?: string;
  analysisId?: string;
  evaluationId?: string;
  screenshotsUrls: string[];
}

export interface VideoInterviewConversation {
  status: string;
  conversationId: string;
  conversationUrl: string;
  personaId?: string;
  createdAt: string;
  updatedAt?: string;
  replicaId?: string;
  callbackUrl: string;
  conversationName: string;
  conversationalContext?: string;
  durationMinutes?: number;
  overallScore?: number;
  startTime?: string;
  endTime?: string;
}

export enum InterviewTabEnum {
  Evaluation = "Evaluation",
  Transcript = "Transcript",
  Candidate = "Candidate",
  JobApplication = "JobApplication",
  Screenshots = "Screenshots",
}

export interface CandidateEvaluation {
  _id: string;
  interviewId: string;
  overallScore: number;
  appearance: string;
  behaviorAndAction: string;
  screenActivity: string;
  emotionalState: string;
  notes: string;
  createdAt: Date;
}
