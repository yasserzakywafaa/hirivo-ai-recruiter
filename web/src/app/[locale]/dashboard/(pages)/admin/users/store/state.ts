import { Company } from "@/src/lib/types/company";
import { PagingInfo } from "@/src/lib/types/types";
import { User } from "@/src/lib/types/user";

export interface UserWithCompanyAndJobsCount extends User {
  company: Company;
  jobsCount: number;
}

export interface DashboardAdminUsersInitialState {
  isFetching: boolean;
  users: UserWithCompanyAndJobsCount[];
  paging: PagingInfo;
}

export const getDashboardAdminUsersInitialState =
  (): DashboardAdminUsersInitialState => {
    return {
      isFetching: false,
      users: [],
      paging: {
        pageNumber: 1,
        pageSize: 20,
        totalCount: 0,
        totalPagesCount: 0,
      },
    };
  };
