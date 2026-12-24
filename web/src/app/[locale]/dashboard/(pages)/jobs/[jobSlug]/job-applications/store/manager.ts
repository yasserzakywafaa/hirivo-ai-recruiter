import { ApiResponse, ApiResponseWithPaging } from "@/src/lib/types/types";
import { Job, JobApplication, JobApplicationStatus } from "@/src/lib/types/job";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { DashboardJobApplicationsStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { collapseGridRow } from "@yasserzakywafaa/client-core/web/motion";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getCandidateById } from "@/src/lib/api/(services)/candidates";
import { getJobById } from "@/src/lib/api/(services)/jobs";
import { pageAfterDelete } from "@/src/lib/utils/pageAfterDelete";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export enum JobApplicationFilterType {
  ALL = "all",
  TOP_CANDIDATES_INTERVIEW = "top_candidates_interview",
  TOP_CANDIDATES_RESUME = "top_candidates_resume",
  STATUS_PENDING_INTERVIEW = "status_pending_interview",
  STATUS_NOT_MATCHED = "status_not_matched",
  STATUS_INTERVIEWED = "status_interviewed",
  STATUS_REJECTED = "status_rejected",
  STATUS_SHORTLISTED = "status_shortlisted",
}

export interface JobApplicationFilter {
  type: JobApplicationFilterType;
  label: string;
  isActive: boolean;
}

export interface DashboardJobApplicationsManager {
  setUp: (job: Job) => void;
  fetchAllJobApplicationsByJobId: (
    pageNumber?: number,
    pageSize?: number,
    companyId?: string,
    filter?: JobApplicationFilterType
  ) => Promise<ApiResponseWithPaging<JobApplication[]>>;
  handlePaginationChange: (pageNumber: number, pageSize: number) => void;
  handleDeleteJobApplication: (jobApplicationId: string) => Promise<void>;
  /** Loads an application's page. Nothing is stored once `isCurrent()` is false (the user has left it). */
  fetchJobApplicationPage: (
    jobApplicationId: string,
    isCurrent: () => boolean
  ) => Promise<void>;
  updateJobApplicationStatus: (
    jobApplicationId: string,
    newStatus: JobApplicationStatus
  ) => Promise<void>;
  handleFilterChange: (filterType: JobApplicationFilterType) => void;
  getFilters: () => JobApplicationFilter[];
}

export const useDashboardJobApplicationsManager = (
  store: DashboardJobApplicationsStore
): DashboardJobApplicationsManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const t = useTranslations("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS");

  const setUp = async (job: Job): Promise<void> => {
    if (!auth.user) {
      return;
    }
    if (!job._id) {
      throw new Error("❌ Job ID is required!");
    }

    store.setJob(job);

    try {
      store.setIsFetching(true);

      await fetchAllJobApplicationsByJobId(
        store.state.paging.pageNumber,
        store.state.paging.pageSize,
        job._id,
        store.state.currentFilter
      );
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchAllJobApplicationsByJobId = async (
    pageNumber: number = 1,
    pageSize: number = 20,
    jobId: string,
    filter: JobApplicationFilterType = JobApplicationFilterType.ALL
  ): Promise<ApiResponseWithPaging<JobApplication[]>> => {
    try {
      const params: any = {
        pageNumber,
        pageSize,
      };

      // Add filter parameters based on filter type
      if (filter !== JobApplicationFilterType.ALL) {
        switch (filter) {
          case JobApplicationFilterType.TOP_CANDIDATES_INTERVIEW:
            params.sortBy = "interviewScore";
            params.sortOrder = "desc";
            break;
          case JobApplicationFilterType.TOP_CANDIDATES_RESUME:
            params.sortBy = "resumeScore";
            params.sortOrder = "desc";
            break;
          case JobApplicationFilterType.STATUS_PENDING_INTERVIEW:
            params.status = JobApplicationStatus.PENDING_INTERVIEW;
            break;
          case JobApplicationFilterType.STATUS_NOT_MATCHED:
            params.status = JobApplicationStatus.NOT_MATCHED;
            break;
          case JobApplicationFilterType.STATUS_INTERVIEWED:
            params.status = JobApplicationStatus.INTERVIEWED;
            break;
          case JobApplicationFilterType.STATUS_REJECTED:
            params.status = JobApplicationStatus.REJECTED;
            break;
          case JobApplicationFilterType.STATUS_SHORTLISTED:
            params.status = JobApplicationStatus.SHORTLISTED;
            break;
        }
      }

      const jobApplicationsResponse = await axiosInstance.get<
        ApiResponseWithPaging<JobApplication[]>
      >(
        END_POINTS.JOB.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_JOB_ID(
          jobId
        ),
        { params }
      );

      store.setJobApplicationsWithPaging(
        jobApplicationsResponse.data.results,
        jobApplicationsResponse.data.paging
      );

      return jobApplicationsResponse.data;
    } catch (error) {
      throw error;
    }
  };

  const fetchJobApplicationPage = async (
    jobApplicationId: string,
    isCurrent: () => boolean
  ): Promise<void> => {
    const jobApplicationResponse = await axiosInstance.get<
      ApiResponse<JobApplication>
    >(
      END_POINTS.JOB.JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(
        jobApplicationId
      )
    );
    const jobApplication = jobApplicationResponse.data.results;
    if (!jobApplication) throw new Error("Job application not found");

    // The application itself still shows when its job or candidate can't be loaded.
    const [job, candidate] = await Promise.all([
      getJobById(jobApplication.jobId).catch(() => null),
      getCandidateById(jobApplication.candidateId).catch(() => null),
    ]);

    if (!isCurrent()) return;
    store.setJobApplication(jobApplication);
    store.setJob(job);
    store.setCandidate(candidate);
  };

  const handlePaginationChange = async (
    pageNumber: number,
    pageSize: number
  ): Promise<void> => {
    if (!auth.user) {
      return;
    }
    if (!store.state.job?._id) {
      throw new Error("❌ Job ID is required!");
    }

    try {
      store.setIsFetching(true);
      await fetchAllJobApplicationsByJobId(
        pageNumber,
        pageSize,
        store.state.job._id,
        store.state.currentFilter
      );
    } catch (error) {
      console.error("Failed to fetch job applications:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleDeleteJobApplication = async (
    jobApplicationId: string
  ): Promise<void> => {
    if (!auth.user) {
      return;
    }
    if (!store.state.job?._id) {
      throw new Error("❌ Job ID is required!");
    }
    const jobId = store.state.job._id;

    try {
      store.setIsFetching(true);
      await axiosInstance.delete(
        END_POINTS.JOB.JOB_APPLICATIONS.DELETE_JOB_APPLICATION(jobApplicationId)
      );

      Notify({
        content: t("NOTIFICATIONS.JOB_APPLICATION_DELETED"),
        type: ToastTypes.Success,
      });

      store.setIsFetching(false);
      const { jobApplications, paging, currentFilter } = store.state;
      await collapseGridRow(jobApplicationId, async () => {
        await fetchAllJobApplicationsByJobId(
          pageAfterDelete(paging, jobApplications.length),
          paging.pageSize,
          jobId,
          currentFilter
        );
      });
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const updateJobApplicationStatus = async (
    jobApplicationId: string,
    newStatus: JobApplicationStatus
  ): Promise<void> => {
    try {
      const response = await axiosInstance.patch<ApiResponse<JobApplication>>(
        END_POINTS.JOB.JOB_APPLICATIONS.UPDATE_JOB_APPLICATION_STATUS(
          jobApplicationId
        ),
        { status: newStatus }
      );

      store.replaceJobApplication(response.data.results);

      Notify({
        content: t("JOB_APPLICATION.NOTIFICATIONS.STATUS_UPDATED"),
        type: "success",
      });
    } catch (error) {
      console.error("Failed to update job application status:", error);
      Notify({
        content: t("JOB_APPLICATION.NOTIFICATIONS.STATUS_UPDATE_FAILED"),
        type: "error",
      });
      throw error;
    }
  };

  const handleFilterChange = async (
    filterType: JobApplicationFilterType
  ): Promise<void> => {
    if (!auth.user) {
      return;
    }
    if (!store.state.job?._id) {
      throw new Error("❌ Job ID is required!");
    }

    try {
      store.setIsFetching(true);
      store.setCurrentFilter(filterType);

      // Reset to first page when changing filters
      await fetchAllJobApplicationsByJobId(
        1,
        store.state.paging.pageSize,
        store.state.job._id,
        filterType
      );
    } catch (error) {
      console.error("Failed to apply filter:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const getFilters = (): JobApplicationFilter[] => {
    const currentFilter = store.state.currentFilter;

    return [
      {
        type: JobApplicationFilterType.ALL,
        label: t("FILTERS.ALL"),
        isActive: currentFilter === JobApplicationFilterType.ALL,
      },
      {
        type: JobApplicationFilterType.TOP_CANDIDATES_INTERVIEW,
        label: t("FILTERS.TOP_CANDIDATES_INTERVIEW"),
        isActive:
          currentFilter === JobApplicationFilterType.TOP_CANDIDATES_INTERVIEW,
      },
      {
        type: JobApplicationFilterType.TOP_CANDIDATES_RESUME,
        label: t("FILTERS.TOP_CANDIDATES_RESUME"),
        isActive:
          currentFilter === JobApplicationFilterType.TOP_CANDIDATES_RESUME,
      },
      {
        type: JobApplicationFilterType.STATUS_PENDING_INTERVIEW,
        label: t("FILTERS.STATUS_PENDING_INTERVIEW"),
        isActive:
          currentFilter === JobApplicationFilterType.STATUS_PENDING_INTERVIEW,
      },
      {
        type: JobApplicationFilterType.STATUS_NOT_MATCHED,
        label: t("FILTERS.STATUS_NOT_MATCHED"),
        isActive: currentFilter === JobApplicationFilterType.STATUS_NOT_MATCHED,
      },
      {
        type: JobApplicationFilterType.STATUS_INTERVIEWED,
        label: t("FILTERS.STATUS_INTERVIEWED"),
        isActive: currentFilter === JobApplicationFilterType.STATUS_INTERVIEWED,
      },
      {
        type: JobApplicationFilterType.STATUS_REJECTED,
        label: t("FILTERS.STATUS_REJECTED"),
        isActive: currentFilter === JobApplicationFilterType.STATUS_REJECTED,
      },
      {
        type: JobApplicationFilterType.STATUS_SHORTLISTED,
        label: t("FILTERS.STATUS_SHORTLISTED"),
        isActive: currentFilter === JobApplicationFilterType.STATUS_SHORTLISTED,
      },
    ];
  };

  return {
    setUp,
    fetchAllJobApplicationsByJobId,
    handlePaginationChange,
    handleDeleteJobApplication,
    fetchJobApplicationPage,
    updateJobApplicationStatus,
    handleFilterChange,
    getFilters,
  };
};
