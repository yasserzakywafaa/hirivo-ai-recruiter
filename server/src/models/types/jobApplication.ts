import { RelevancyCheck } from "../../services/interview/interviewService";

export enum JobApplicationStatus {
  PENDING_INTERVIEW = "pending_interview",
  NOT_MATCHED = "not_matched",
  INTERVIEWED = "interviewed",
  SHORTLISTED = "shortlisted",
  REJECTED = "rejected",
}

export interface JobApplication {
  _id?: string;
  jobId: string;
  companyId: string;
  candidateId: string;

  // Candidate Information (from form)
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location?: string;

  // Resume and Documents
  resumeUrl?: string;
  resumeOriginalName?: string;
  resumeParsedText?: string;

  // Application Details
  coverLetter?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  expectedSalary: string;
  currency: string;
  availableStartDate: string;
  willingToRelocate?: boolean;

  // Relevancy Check
  relevancy: RelevancyCheck;

  // Application Metadata
  status: JobApplicationStatus;
  applicationSource?: string; // e.g., "website", "linkedin", "referral"
  locale?: string;
  interviewId?: string;

  // Timestamps
  appliedAt: Date;
  createdAt: Date;
  updatedAt: Date;

  // Optional fields for future features
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  interviewScheduledAt?: Date;
}

export interface CreateJobApplicationInput {
  jobId: string;
  companyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location?: string;
  coverLetter?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  expectedSalary: string;
  currency: string;
  availableStartDate: string;
  willingToRelocate?: boolean;
  resumeUrl?: string;
  resumeOriginalName?: string;
  resumeParsedText?: string;
  locale?: string;
  applicationSource?: string;
}
