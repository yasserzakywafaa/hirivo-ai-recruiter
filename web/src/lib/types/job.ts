import { Candidate } from "./candidate";
import { Company } from "./company";
import { RelevancyCheck } from "./interview";
import { SupportedLanguages } from "./languages";

export enum JobStatus {
  ACTIVE = "active",
  PAUSED = "paused",
  ARCHIVED = "archived",
}

export interface JobParams {
  title: string;
  description: string;
  location?: string;
  timezone?: string;
  type?: string;
  salary?: number;
  currency?: string;
  interviewProcess: {
    questions: string[];
    transcript?: string;
    interviewLanguage: SupportedLanguages;
    customTavusConfig: CustomTavusConfig | undefined;
  };
  seniority?: string;
  urgency?: string;
  industry?: string;
  benefits?: string;
  requirements?: string;
  technologies?: string[];
}

export interface CustomTavusConfig {
  replicaName?: string;
  personaName?: string;
  replicaId: string;
  personaId: string;
  useDynamicConfig?: boolean;
}

export interface Applicant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  resume: string;
  coverLetter: string;
  status: ApplicantStatus;
}

export enum ApplicantStatus {
  PENDING = "pending",
  REVIEWING = "reviewing",
  INTERVIEWING = "interviewing",
  HIRED = "hired",
}

export interface Job {
  _id?: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  status: JobStatus;
  companyId: string;
  jobParams: JobParams;
  candidates: string[]; // applicant ids
  applications: string[]; // job application ids
  interviews: string[]; // interview ids
  createdBy: string;
  updatedBy: string;
}

export enum JobApplicationStatus {
  PENDING_INTERVIEW = "pending_interview",
  NOT_MATCHED = "not_matched",
  INTERVIEWED = "interviewed",
  REJECTED = "rejected",
  SHORTLISTED = "shortlisted",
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
  interviewScore?: number;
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

export interface JobApplicationDataForInterview {
  job: Job;
  company: Company;
  candidate: Candidate;
  jobApplication: JobApplication;
}
