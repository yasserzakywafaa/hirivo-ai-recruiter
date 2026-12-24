import { ApiResponse, ApiResponseWithPaging } from "@/src/lib/types/types";
import { Candidate, CandidateWithJobDetails } from "@/src/lib/types/candidate";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { CandidateJobApplications } from "./state";
import { DashboardCandidatesStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { collapseGridRow } from "@yasserzakywafaa/client-core/web/motion";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { pageAfterDelete } from "@/src/lib/utils/pageAfterDelete";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface DashboardCandidatesManager {
  setUp: () => Promise<void>;
  fetchAllCandidates: (
    pageNumber: number,
    pageSize: number,
    companyId: string
  ) => Promise<void>;
  /** Loads a candidate's page. Nothing is stored once `isCurrent()` is false (the user has left it). */
  fetchCandidatePage: (
    candidateId: string,
    isCurrent: () => boolean
  ) => Promise<void>;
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
      return;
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

  const fetchCandidatePage = async (
    candidateId: string,
    isCurrent: () => boolean
  ): Promise<void> => {
    const candidateResponse = await axiosInstance.get<ApiResponse<Candidate>>(
      END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(candidateId)
    );
    const jobApplicationsResponse = await axiosInstance.get<
      ApiResponse<CandidateJobApplications[]>
    >(
      END_POINTS.JOB.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID(
        candidateId
      )
    );

    if (!isCurrent()) return;
    store.setCandidate(candidateResponse.data.results);
    store.setCandidateJobApplications(jobApplicationsResponse.data.results);
  };

  const handlePaginationChange = async (
    pageNumber: number,
    pageSize: number
  ): Promise<void> => {
    if (!auth.user) {
      return;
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
      return;
    }
    const { companyId } = auth.user;

    try {
      store.setIsFetching(true);
      await axiosInstance.delete(
        END_POINTS.CANDIDATE.DELETE_CANDIDATE(candidateId)
      );

      Notify({
        content: t("NOTIFICATIONS.CANDIDATE_DELETED"),
        type: ToastTypes.Success,
      });

      store.setIsFetching(false);
      const { candidatesWithJobDetails, paging } = store.state;
      await collapseGridRow(candidateId, () =>
        fetchAllCandidates(
          pageAfterDelete(paging, candidatesWithJobDetails.length),
          paging.pageSize,
          companyId
        )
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
    fetchCandidatePage,
  };
};
