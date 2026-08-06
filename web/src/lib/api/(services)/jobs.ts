import { Company } from "@/src/lib/types/company";
import END_POINTS from "../../application/shared/endpoints";
import { Job } from "@/src/lib/types/job";
import { notFound } from "next/navigation";

export const getAllJobs = async (): Promise<Job[]> => {
  try {
    const response = await fetch(END_POINTS.JOB.GET_ALL_JOBS);
    if (!response.ok) {
      notFound();
    }
    const results = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching jobs:`, error);

    return [];
  }
};

export const getAllJobsByCompanySlug = async (
  companySlug: string
): Promise<{ jobs: Job[]; company: Company }> => {
  if (!companySlug) throw new Error("❌ Company slug is required");

  try {
    const response = await fetch(
      END_POINTS.JOB.GET_JOBS_BY_COMPANY_SLUG(companySlug)
    );

    if (!response.ok) {
      notFound();
    }
    const result = await response.json();
    const { jobs, company } = result.results;

    return { jobs, company };
  } catch (error) {
    console.error(`❌ Error fetching jobs:`, error);

    throw error;
  }
};

export const getJobById = async (jobId: string): Promise<Job | null> => {
  try {
    const response = await fetch(END_POINTS.JOB.GET_JOB_BY_ID(jobId));
    if (!response.ok) {
      notFound();
    }
    const results = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching job by Id:`, error);

    return null;
  }
};

export const getJobBySlug = async (jobSlug: string): Promise<Job | null> => {
  try {
    const response = await fetch(END_POINTS.JOB.GET_JOB_BY_SLUG(jobSlug));
    if (!response.ok) {
      notFound();
    }
    const results = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching job by Slug:`, error);

    return null;
  }
};

export const updateJobStatus = async (
  jobId: string,
  status: string
): Promise<Job | null> => {
  try {
    const response = await fetch(END_POINTS.JOB.UPDATE_JOB_STATUS(jobId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
      cache: "no-cache",
    });
    if (!response.ok) {
      notFound();
    }
    const results = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error updating job status:`, error);
    return null;
  }
};
