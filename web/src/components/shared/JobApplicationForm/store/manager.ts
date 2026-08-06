"use client";

import { Candidate, ValidationErrors } from "./state";
import { Job, JobApplication, JobStatus } from "@/src/lib/types/job";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ApiResponse } from "@/src/lib/types/types";
import { Company } from "@/src/lib/types/company";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { JobApplicationStore } from "./store";
import routes from "@/src/lib/application/routes";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export interface JobApplicationData {
  jobId: string;
  companyId: string;
  candidate: Candidate;
}

export interface JobApplicationResponse {
  jobId: string;
  candidateId: string;
  jobApplicationId: string;
  isRelevant: boolean;
  isJobPaused: boolean;
  jobApplication: JobApplication;
  score: number;
  jobStatus: JobStatus;
}

export interface JobApplicationManager {
  validateForm: () => boolean;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  handleFileUpload: (file: File) => void;
  handleFileRejected: (reason: string) => void;
  handleSubmitApplication: (
    jobId: string,
    companyId: string,
    jobApplicationId?: string
  ) => Promise<string | undefined>;
  handleFetchJobDetails: (
    jobSlug: string,
    companySlug: string
  ) => Promise<void>;
}

export const useJobApplicationManager = (
  store: JobApplicationStore
): JobApplicationManager => {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations("PAGES.COMPANY_JOBS.APPLY_FOR_JOB.FORM");
  const validateForm = (): boolean => {
    const { candidate } = store.state;
    const newErrors: ValidationErrors = {};

    if (!candidate.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!candidate.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!candidate.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(candidate.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // if (!candidate.phone.trim()) {
    //   newErrors.phone = "Phone number is required";
    // }

    if (!candidate.resume) {
      newErrors.resume = "Resume is required";
    }

    // if (!candidate.agreedToTerms) {
    //   newErrors.agreedToTerms = "You must agree to the terms and conditions";
    // }

    store.setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    const fieldValue = type === "checkbox" ? checked : value;
    store.updateCandidateField(name as keyof Candidate, fieldValue);

    // Clear error when user starts typing
    if (store.state.errors[name]) {
      store.clearError(name);
    }
  };

  const handleFileUpload = (file: File) => {
    store.updateCandidateField("resume", file);
    if (store.state.errors.resume) {
      store.clearError("resume");
    }
  };

  const handleFileRejected = (reason: string) => {
    Notify({
      type: ToastTypes.Error,
      content: reason,
    });
  };

  const handleSubmitApplication = async (
    jobId: string,
    companyId: string,
    jobApplicationId?: string
  ): Promise<string | undefined> => {
    if (!validateForm()) {
      return undefined;
    }

    store.setIsSubmitting(true);

    try {
      const formData = new FormData();

      // Add candidate data to form data
      const { candidate } = store.state;
      formData.append("jobId", jobId);
      formData.append("companyId", companyId);
      formData.append("firstName", candidate.firstName);
      formData.append("lastName", candidate.lastName);
      formData.append("email", candidate.email);
      formData.append("phone", candidate.phone);
      formData.append("location", candidate.location);
      formData.append("coverLetter", candidate.coverLetter);
      formData.append("linkedinUrl", candidate.linkedinUrl);
      formData.append("portfolioUrl", candidate.portfolioUrl);
      formData.append("expectedSalary", candidate.expectedSalary);
      formData.append("currency", candidate.currency);
      formData.append("availableStartDate", candidate.availableStartDate);
      formData.append(
        "willingToRelocate",
        candidate.willingToRelocate.toString()
      );

      if (candidate.resume) {
        formData.append(APP_CONSTANTS.REQUEST_FILE_NAME, candidate.resume);
      }

      const response = await fetch(END_POINTS.JOB.APPLY_FOR_JOB(jobId), {
        method: "POST",
        body: formData,
      });
      const responseData: ApiResponse<JobApplicationResponse> =
        await response.json();

      if (responseData.results && responseData.results.isRelevant === false) {
        router.push(
          routes.jobs.notRelevant(
            params.companySlug as string,
            params.jobSlug as string,
            responseData.results.jobApplicationId
          )
        );
        throw new Error(t("SUBMIT_ERROR_MESSAGE"));
      } else if (
        responseData.results &&
        responseData.results.jobStatus === JobStatus.PAUSED
      ) {
        throw new Error(t("PAUSED_STATUS_MESSAGE"));
      } else {
        store.resetForm();
        return responseData.results.jobApplicationId;
      }
    } catch (error: any) {
      console.error("❌ Failed to submit application:", error);

      let errorMessage = "Failed to submit application. Please try again.";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Notify({
        type: ToastTypes.Error,
        content: errorMessage,
      });

      return "";
    } finally {
      store.setIsSubmitting(false);
    }
  };

  const handleFetchJobDetails = async (
    jobSlug: string,
    companySlug: string
  ): Promise<void> => {
    store.setIsLoading(true);

    try {
      // Fetch job and company data
      const [jobResponse, companyResponse] = await Promise.all([
        fetch(END_POINTS.JOB.GET_JOB_BY_SLUG(jobSlug)),
        fetch(END_POINTS.COMPANIES.GET_BY_SLUG(companySlug)),
      ]);

      const job: ApiResponse<Job> = await jobResponse.json();
      const company: ApiResponse<Company> = await companyResponse.json();

      store.setJob(job.results);
      store.setCompany(company.results);
    } catch (error: any) {
      console.error("❌ Failed to fetch job data:", error);

      Notify({
        type: ToastTypes.Error,
        content: "Failed to load job information. Please refresh the page.",
      });
    } finally {
      store.setIsLoading(false);
    }
  };

  return {
    validateForm,
    handleInputChange,
    handleFileUpload,
    handleFileRejected,
    handleSubmitApplication,
    handleFetchJobDetails,
  };
};
