import { JobApplication } from "@/src/lib/types/job";
import { PagingInfo } from "@/src/lib/types/types";
import { SessionInterview } from "@/src/lib/types/interview";

export interface DashboardAdminInterviewsInitialState {
  isFetching: boolean;
  interviews: GridInterview[];
  paging: PagingInfo;
}

export interface GridInterview extends SessionInterview {
  jobApplication: JobApplication;
  evaluationScore: number;
}

export const getDashboardAdminInterviewsInitialState =
  (): DashboardAdminInterviewsInitialState => {
    return {
      isFetching: false,
      interviews: [],
      paging: {
        pageNumber: 1,
        pageSize: 20,
        totalCount: 0,
        totalPagesCount: 0,
      },
    };
  };
