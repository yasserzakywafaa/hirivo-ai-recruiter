import { ApiResponseWithPaging } from "@/src/lib/types/types";
import { DashboardInterviewsStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { GridInterview } from "./state";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

export interface DashboardInterviewsManager {
  setUp: () => void;
  fetchInterviewsByCompanyId: (
    companyId: string,
    pageNumber?: number,
    pageSize?: number
  ) => Promise<void>;
  handlePaginationChange: (pageNumber: number, pageSize: number) => void;
}

export const useDashboardInterviewsManager = (
  store: DashboardInterviewsStore
): DashboardInterviewsManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const setUp = async (): Promise<void> => {
    if (!auth.user) {
      console.error("❌ User must be logged in!");
      return;
    }

    try {
      store.setIsFetching(true);

      await fetchInterviewsByCompanyId(
        auth.user.companyId || "",
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchInterviewsByCompanyId = async (
    companyId: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<void> => {
    if (!companyId) {
      console.error("❌ Company ID is required to fetch interviews");
      return;
    }

    try {
      const interviewsResponse = await axiosInstance.get<
        ApiResponseWithPaging<GridInterview[]>
      >(END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEWS_BY_COMPANY_ID(companyId), {
        params: {
          pageNumber,
          pageSize,
        },
      });

      store.setInterviewsWithPaging(
        interviewsResponse.data.results,
        interviewsResponse.data.paging
      );
    } catch (error) {
      throw error;
    }
  };

  const handlePaginationChange = async (
    pageNumber: number,
    pageSize: number
  ): Promise<void> => {
    if (!auth.user) {
      throw new Error("User must be logged in!");
    }

    try {
      store.setIsFetching(true);
      await fetchInterviewsByCompanyId(
        auth.user.companyId || "",
        pageNumber,
        pageSize
      );
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    setUp,
    fetchInterviewsByCompanyId,
    handlePaginationChange,
  };
};
