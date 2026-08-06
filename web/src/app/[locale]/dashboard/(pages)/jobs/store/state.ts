import { CustomTavusConfig, Job, JobStatus } from "@/src/lib/types/job";

import { PagingInfo } from "@/src/lib/types/types";
import { SupportedLanguages } from "@/src/lib/types/languages";

export interface DashboardJobsInitialState {
  isFetching: boolean;
  jobs: Job[];
  job: Job;
  paging: PagingInfo;
  includedFields: Record<string, boolean>;
}

export enum JobPageMode {
  CREATE = "create",
  EDIT = "edit",
}

export type JobForm = {
  title: string;
  urgency: string;
  jobType: string;
  seniority: string;
  budget: string;
  currency: string;
  technologies: string[];
  location: string;
  timezone: string;
  description: string;
  interviewProcess: {
    questions: string[];
    transcript: string;
    interviewLanguage: SupportedLanguages;
    customTavusConfig: CustomTavusConfig;
  };
};

export type IncludedFields = {
  title: boolean;
  description: boolean;
  type: boolean;
  urgency: boolean;
  salary: boolean;
  seniority: boolean;
  location: boolean;
  timezone: boolean;
};

export const getDashboardJobsInitialState = ({
  jobTypes,
  seniorityLevels,
  urgencyOptions,
  technologiesList,
  currencies,
  timezones,
}: {
  jobTypes: string[];
  seniorityLevels: string[];
  urgencyOptions: string[];
  technologiesList: string[];
  currencies: string[];
  timezones: string[];
}): DashboardJobsInitialState => {
  return {
    isFetching: false,
    jobs: [],
    job: getDashboardJobDetailsPageInitialState({
      jobTypes,
      seniorityLevels,
      urgencyOptions,
      technologiesList,
      currencies,
      timezones,
    }),
    paging: {
      pageNumber: 1,
      pageSize: 20,
      totalCount: 0,
      totalPagesCount: 0,
    },
    includedFields: {
      title: true,
      description: true,
      type: true,
      urgency: false,
      salary: false,
      seniority: false,
      location: false,
      timezone: false,
    },
  };
};

export const getDashboardJobDetailsPageInitialState = ({
  jobTypes,
  seniorityLevels,
  urgencyOptions,
  technologiesList,
  currencies,
  timezones,
  customTavusConfig,
}: {
  jobTypes: string[];
  seniorityLevels: string[];
  urgencyOptions: string[];
  technologiesList: string[];
  currencies: string[];
  timezones: string[];
  customTavusConfig?: CustomTavusConfig | undefined;
}): Job => {
  return {
    _id: "",
    slug: "",
    jobParams: {
      title: "",
      description: "",
      location: "",
      timezone: "",
      type: "",
      industry: "",
      salary: undefined,
      currency: currencies[0] ?? "",
      interviewProcess: {
        questions: [""],
        transcript: "",
        interviewLanguage: SupportedLanguages.en,
        customTavusConfig: customTavusConfig ?? undefined,
      },
      benefits: "",
      requirements: "",
      seniority: seniorityLevels[0] ?? "",
      urgency: urgencyOptions[0] ?? "",
      technologies: technologiesList.slice(0, 2) as string[],
    },
    candidates: [],
    applications: [],
    createdBy: "",
    updatedBy: "",
    status: JobStatus.ACTIVE,
    companyId: "",
    interviews: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};
