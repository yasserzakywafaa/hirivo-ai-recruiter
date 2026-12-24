import { ApiResponse, ApiResponseWithPaging } from "@/src/lib/types/types";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { DashboardAdminJobsStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { Job } from "@/src/lib/types/job";
import { collapseGridRow } from "@yasserzakywafaa/client-core/web/motion";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { pageAfterDelete } from "@/src/lib/utils/pageAfterDelete";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface DashboardAdminJobsManager {
  setUp: () => Promise<void>;
  handleFetchAllJobs: (pageNumber: number, pageSize: number) => Promise<void>;
  handleCreateJob: (
    job: Job,
    userId: string,
    companyId: string
  ) => Promise<Job>;
  handleGetJobById: (jobId: string) => Promise<Job>;
  handleGetJobBySlug: (jobSlug: string) => Promise<Job>;
  handleUpdateJob: (job: Job) => Promise<Job>;
  handleUpdateJobStatus: (jobId: string, status: string) => Promise<Job>;
  handleDeleteJob: (jobId: string) => Promise<void>;
  handlePaginationChange: (pageNumber: number, pageSize: number) => void;
}

export const useDashboardAdminJobsManager = (
  store: DashboardAdminJobsStore
): DashboardAdminJobsManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const t = useTranslations("DASHBOARD.PAGES.JOBS");

  const setUp = async (): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);

      await handleFetchAllJobs(
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleFetchAllJobs = async (
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<void> => {
    try {
      const jobsResponse = await axiosInstance.get<
        ApiResponseWithPaging<Job[]>
      >(END_POINTS.ADMIN.JOBS.GET_ALL_JOBS, {
        params: {
          pageNumber,
          pageSize,
        },
      });

      store.setJobs(jobsResponse.data.results);
      store.setPaging(jobsResponse.data.paging);
    } catch (error) {
      throw error;
    }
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
      await handleFetchAllJobs(pageNumber, pageSize);
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleCreateJob = async (
    job: Job,
    userId: string,
    companyId: string
  ): Promise<Job> => {
    try {
      store.setIsFetching(true);
      const response = await axiosInstance.post<ApiResponse<Job>>(
        END_POINTS.JOB.CREATE_JOB,
        {
          job,
          userId,
          companyId,
        }
      );

      Notify({
        content: t("CREATE_JOB.FORM.NOTIFICATIONS.JOB_CREATED"),
        type: ToastTypes.Success,
      });

      console.log("✅ Job created successfully!", {
        jobName: job.jobParams.title,
        userId,
        companyId,
      });

      return response.data.results;
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleGetJobById = async (jobId: string): Promise<Job> => {
    if (!jobId) {
      throw new Error("Job ID is required");
    }

    try {
      store.setIsFetching(true);
      const response = await axiosInstance.get<ApiResponse<Job>>(
        END_POINTS.JOB.GET_JOB_BY_ID(jobId)
      );

      store.setJob(response.data.results);

      return response.data.results;
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleGetJobBySlug = async (jobSlug: string): Promise<Job> => {
    try {
      store.setIsFetching(true);
      const response = await axiosInstance.get<ApiResponse<Job>>(
        END_POINTS.JOB.GET_JOB_BY_SLUG(jobSlug)
      );

      return response.data.results;
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleUpdateJob = async (job: Job): Promise<Job> => {
    if (!job._id) {
      throw new Error("Job ID is required");
    }

    try {
      store.setIsFetching(true);
      const response = await axiosInstance.put<ApiResponse<Job>>(
        END_POINTS.JOB.UPDATE_JOB(job._id),
        { job }
      );

      Notify({
        content: t("CREATE_JOB.FORM.NOTIFICATIONS.JOB_UPDATED"),
        type: ToastTypes.Success,
      });

      return response.data.results;
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleUpdateJobStatus = async (
    jobId: string,
    status: string
  ): Promise<Job> => {
    if (!jobId) {
      throw new Error("Job ID is required");
    }

    try {
      store.setIsFetching(true);
      const response = await axiosInstance.patch<ApiResponse<Job>>(
        END_POINTS.JOB.UPDATE_JOB_STATUS(jobId),
        { status }
      );

      Notify({
        content: t("CREATE_JOB.FORM.NOTIFICATIONS.JOB_UPDATED"),
        type: ToastTypes.Success,
      });

      return response.data.results;
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleDeleteJob = async (jobId: string): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);
      await axiosInstance.delete(END_POINTS.JOB.DELETE_JOB(jobId));

      Notify({
        content: t("CREATE_JOB.FORM.NOTIFICATIONS.JOB_DELETED"),
        type: ToastTypes.Success,
      });

      store.setIsFetching(false);
      const { jobs, paging } = store.state;
      await collapseGridRow(jobId, () =>
        handleFetchAllJobs(
          pageAfterDelete(paging, jobs.length),
          paging.pageSize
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
    handleFetchAllJobs,
    handleCreateJob,
    handleGetJobById,
    handleGetJobBySlug,
    handleUpdateJob,
    handleDeleteJob,
    handlePaginationChange,
    handleUpdateJobStatus,
  };
};
