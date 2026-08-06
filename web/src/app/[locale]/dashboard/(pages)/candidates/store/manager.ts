import { ApiResponse, ApiResponseWithPaging } from "@/src/lib/types/types";
import { Candidate, CandidateWithJobDetails } from "@/src/lib/types/candidate";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { CandidateJobApplications } from "./state";
import { DashboardCandidatesStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface DashboardCandidatesManager {
  setUp: () => Promise<void>;
  fetchAllCandidates: (
    pageNumber: number,
    pageSize: number,
    companyId: string
  ) => Promise<void>;
  fetchCandidateInfo: (candidateId: string) => Promise<void>;
  fetchCandidateJobApplications: (
    candidateId: string
  ) => Promise<CandidateJobApplications[]>;
  handlePaginationChange: (
    pageNumber: number,
    pageSize: number
  ) => Promise<void>;
  handleDeleteCandidate: (candidateId: string) => Promise<void>;
}

export const useDashboardCandidatesManager = (
  store: DashboardCandidatesStore
): DashboardCandidatesManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const t = useTranslations("DASHBOARD.PAGES.CANDIDATES");

  const setUp = async (): Promise<void> => {
    if (!auth.user) {
      throw new Error("❌ User must be logged in!");
    }

    try {
      store.setIsFetching(true);

      await fetchAllCandidates(
        store.state.paging.pageNumber,
        store.state.paging.pageSize,
        auth.user.companyId
      );
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchAllCandidates = async (
    pageNumber: number = 1,
    pageSize: number = 20,
    companyId: string
  ): Promise<void> => {
    try {
      const candidatesResponse = await axiosInstance.get<
        ApiResponseWithPaging<CandidateWithJobDetails[]>
      >(
        END_POINTS.CANDIDATE.GET_CANDIDATES_BY_COMPANY_ID_WITH_JOB_DETAILS(
          companyId
        ),
        {
          params: {
            pageNumber,
            pageSize,
          },
        }
      );

      store.setCandidatesWithPaging(
        candidatesResponse.data.results,
        candidatesResponse.data.paging
      );
    } catch (error) {
      throw error;
    }
  };

  const fetchCandidateInfo = async (candidateId: string): Promise<void> => {
    const candidateResponse = await axiosInstance.get<ApiResponse<Candidate>>(
      END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(candidateId)
    );
    store.setCandidate(candidateResponse.data.results);
  };

  const fetchCandidateJobApplications = async (
    candidateId: string
  ): Promise<CandidateJobApplications[]> => {
    const jobApplicationsResponse = await axiosInstance.get<
      ApiResponse<CandidateJobApplications[]>
    >(
      END_POINTS.JOB.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID(
        candidateId
      )
    );

    store.setCandidateJobApplications(jobApplicationsResponse.data.results);

    return jobApplicationsResponse.data.results;
  };

  const handlePaginationChange = async (
    pageNumber: number,
    pageSize: number
  ): Promise<void> => {
    if (!auth.user) {
      throw new Error("❌ User must be logged in!");
    }

    try {
      store.setIsFetching(true);
      await fetchAllCandidates(pageNumber, pageSize, auth.user.companyId);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleDeleteCandidate = async (candidateId: string): Promise<void> => {
    if (!auth.user) {
      throw new Error("❌ User must be logged in!");
    }

    try {
      store.setIsFetching(true);
      await axiosInstance.delete(
        END_POINTS.CANDIDATE.DELETE_CANDIDATE(candidateId)
      );

      Notify({
        content: t("NOTIFICATIONS.CANDIDATE_DELETED"),
        type: ToastTypes.Success,
      });

      await fetchAllCandidates(
        store.state.paging.pageNumber,
        store.state.paging.pageSize,
        auth.user.companyId
      );
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    setUp,
    fetchAllCandidates,
    handlePaginationChange,
    handleDeleteCandidate,
    fetchCandidateInfo,
    fetchCandidateJobApplications,
  };
};
