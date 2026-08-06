import { ApiResponseWithPaging } from "@/src/lib/types/types";
import { DashboardAdminInterviewsStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { GridInterview } from "./state";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

export interface DashboardAdminInterviewsManager {
  setUp: () => void;
  fetchAllInterviews: (pageNumber: number, pageSize: number) => Promise<void>;
  handlePaginationChange: (pageNumber: number, pageSize: number) => void;
}

export const useDashboardAdminInterviewsManager = (
  store: DashboardAdminInterviewsStore
): DashboardAdminInterviewsManager => {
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

      await fetchAllInterviews(
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchAllInterviews = async (
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<void> => {
    try {
      const interviewsResponse = await axiosInstance.get<
        ApiResponseWithPaging<GridInterview[]>
      >(END_POINTS.ADMIN.INTERVIEWS.GET_ALL_INTERVIEWS, {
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
      console.error("❌ User must be logged in!");
      return;
    }

    try {
      store.setIsFetching(true);
      await fetchAllInterviews(pageNumber, pageSize);
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    setUp,
    fetchAllInterviews,
    handlePaginationChange,
  };
};
