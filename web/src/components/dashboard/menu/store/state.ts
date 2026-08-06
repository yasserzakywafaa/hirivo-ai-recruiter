import { Company } from "@/src/lib/types/company";
import { User } from "@/src/lib/types/user";

export interface DashboardMenuInitialState {
  isFetching: boolean;
  company: Company | null;
  user: User | null;
}

export const getDashboardMenuInitialState = (): DashboardMenuInitialState => {
  return {
    isFetching: false,
    company: null,
    user: null,
  };
};
