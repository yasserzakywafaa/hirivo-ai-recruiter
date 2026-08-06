import { Job, JobApplication, JobApplicationStatus } from "@/src/lib/types/job";

import { Candidate } from "@/src/lib/types/candidate";
import { JobApplicationFilterType } from "./manager";
import { PagingInfo } from "@/src/lib/types/types";

export enum JobApplicationTabEnum {
  ApplicationDetails = "ApplicationDetails",
  JobDetails = "JobDetails",
  CandidateDetails = "CandidateDetails",
}

export interface DashboardJobApplicationsInitialState {
  isFetching: boolean;
  job: Job | null;
  jobApplications: JobApplication[];
  paging: PagingInfo;
  currentFilter: JobApplicationFilterType;
  jobApplicationPage: {
    tab: JobApplicationTabEnum;
    jobApplication: JobApplication;
    candidate: Candidate | null;
  };
}

export const getDashboardJobApplicationsInitialState =
  (): DashboardJobApplicationsInitialState => {
    return {
      isFetching: false,
      job: null,
      jobApplications: [],
      paging: {
        pageNumber: 1,
        pageSize: 20,
        totalCount: 0,
        totalPagesCount: 0,
      },
      currentFilter: JobApplicationFilterType.TOP_CANDIDATES_RESUME,
      jobApplicationPage: {
        tab: JobApplicationTabEnum.ApplicationDetails,
        jobApplication: getDashboardJobApplicationInitialState(),
        candidate: null,
      },
    };
  };

export const getDashboardJobApplicationInitialState = (): JobApplication => {
  return {
    jobId: "",
    companyId: "",
    candidateId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    resumeUrl: "",
    expectedSalary: "",
    currency: "",
    availableStartDate: "",
    status: JobApplicationStatus.PENDING_INTERVIEW,
    appliedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    relevancy: {
      isRelevant: false,
      reason: "",
      score: 0,
    },
  };
};
