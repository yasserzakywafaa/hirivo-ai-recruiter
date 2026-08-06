import { Candidate } from "./candidate";
import { Company } from "./company";
import { CustomTavusConfig } from "../../services/interview/interviewService";
import { JobApplication } from "./jobApplication";
import { SupportedLanguages } from "../../utils/languages";

export enum JobStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  INACTIVE = "inactive",
  PAUSED = "paused",
  ARCHIVED = "archived",
}

export interface JobParams {
  title: string;
  description: string;
  location: string;
  timezone: string;
  type: string;
  salary: number;
  currency: string;
  interviewProcess: {
    questions: string[];
    transcript: string;
    interviewLanguage: SupportedLanguages;
    customTavusConfig: CustomTavusConfig | undefined;
  };
  industry?: string;
  benefits?: string;
  requirements?: string;
  technologies?: string[];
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

export interface JobApplicationDataForInterview {
  job: Job;
  company: Company;
  candidate: Candidate;
  jobApplication: JobApplication;
}
