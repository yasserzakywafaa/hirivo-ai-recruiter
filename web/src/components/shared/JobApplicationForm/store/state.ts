import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { Company } from "@/src/lib/types/company";
import { Job } from "@/src/lib/types/job";

export interface Candidate {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  resume: File | null;
  coverLetter: string;
  linkedinUrl: string;
  portfolioUrl: string;
  expectedSalary: string;
  currency: string;
  availableStartDate: string;
  willingToRelocate: boolean;
  agreedToTerms: boolean;
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface JobApplicationInitialState {
  candidate: Candidate;
  errors: ValidationErrors;
  isSubmitting: boolean;
  isLoading: boolean;
  job: Job | undefined;
  company: Company;
  isJobApplicationSubmitted: boolean;
}

export const getJobApplicationInitialState =
  (): JobApplicationInitialState => ({
    candidate: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      location: "",
      resume: null,
      coverLetter: "",
      linkedinUrl: "",
      portfolioUrl: "",
      expectedSalary: "",
      currency: APP_CONSTANTS.CURRENCIES[0] || "USD",
      availableStartDate: "",
      willingToRelocate: false,
      agreedToTerms: false,
    },
    errors: {},
    isSubmitting: false,
    isLoading: false,
    job: undefined,
    isJobApplicationSubmitted: false,
    company: {
      name: "",
      slug: "",
      logo: "",
      _id: "",
      createdAt: new Date(),
      mainColor: "#000000",
      description: "",
      website: "",
    },
  });
