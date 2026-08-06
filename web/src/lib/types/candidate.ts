import { Job, JobApplication } from "./job";

export enum CandidateStatus {
  PENDING_INTERVIEW = "pending_interview",
  NOT_MATCHED = "not_matched",
  INTERVIEWED = "interviewed",
  REJECTED = "rejected",
  SHORTLISTED = "shortlisted",
}

// Shared resume interface
export interface CandidateResume {
  resumeUrl: string;
  resumeOriginalName: string;
  resumeParsedText: string;
}

// Input/form data for creating candidates (used in interviews and job applications)
export interface CandidateInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  pictureUrl?: string;
  resumeParsedText: string;
  resumeUrl?: string | null;
  resumeOriginalName?: string | null;
}

// Full candidate database entity
export interface Candidate {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pictureUrl: string;
  candidateResume: CandidateResume;
  candidateRelevancy: RelevancyCheckResponse;
  status: CandidateStatus;
  createdAt: Date;
  updatedAt: Date;
  jobs: string[];
  companyId: string;
  overallScore: number | null;
  latestJobTitle?: string;
}

export interface RelevancyCheckResponse {
  isRelevant: boolean;
  reason: string;
  score: number;
}

export interface CandidateWithJobDetails extends Candidate {
  latestJob: Job;
  latestJobApplication: JobApplication;
}
