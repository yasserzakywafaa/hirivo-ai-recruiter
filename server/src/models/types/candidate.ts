import { RelevancyCheck } from "../../services/interview/interviewService";

export enum CandidateStatus {
  PENDING_INTERVIEW = "pending_interview",
  NOT_MATCHED = "not_matched",
  INTERVIEWED = "interviewed",
  REJECTED = "rejected",
  HIRED = "hired",
  ACCEPTED = "accepted",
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
  companyId: string;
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
  candidateRelevancy: RelevancyCheck;
  status: CandidateStatus;
  createdAt: Date;
  updatedAt: Date;
  companyId: string;
  overallScore: number | null;
}
