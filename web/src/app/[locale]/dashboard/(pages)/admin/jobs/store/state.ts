import { CustomTavusConfig, Job, JobStatus } from "@/src/lib/types/job";

import { PagingInfo } from "@/src/lib/types/types";
import { SupportedLanguages } from "@/src/lib/types/languages";

export interface DashboardAdminJobsInitialState {
  isFetching: boolean;
  jobs: Job[];
  job: Job;
  paging: PagingInfo;
  includedFields: Record<string, boolean>;
}

export const getDashboardAdminJobsInitialState = ({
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
}): DashboardAdminJobsInitialState => {
  return {
    isFetching: false,
    jobs: [],
    job: getDashboardAdminJobDetailsPageInitialState({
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

export const getDashboardAdminJobDetailsPageInitialState = ({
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
