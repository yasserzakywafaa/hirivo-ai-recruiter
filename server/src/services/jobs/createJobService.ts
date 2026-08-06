import { DBCollectionsEnum, saveToDb } from "../../models/mongoDb";
import {
  deleteDocument,
  updateDocument,
} from "../../models/mongoDb/crudOperations";

import { Job } from "../../models/types";
import { ObjectId } from "mongodb";
import { getSlugFromText } from "../../utils/stringUtils";

export const handleCreateJob = async (
  job: Job,
  userId: string,
  companyId: string
): Promise<ObjectId> => {
  try {
    const jobId = await saveToDb(job, DBCollectionsEnum.jobs);

    const jobSlug = `${getSlugFromText(job.jobParams.title)}-${jobId
      .toString()
      .slice(0, 6)}`;

    await updateDocument(
      jobId.toString(),
      { ...job, slug: jobSlug },
      DBCollectionsEnum.jobs
    );

    return jobId;
  } catch (error) {
    throw error;
  }
};

export const handleUpdateJob = async (
  jobId: string,
  job: Job
): Promise<ObjectId> => {
  console.log("ℹ️ handleUpdateJob:>>>", { jobId, job });

  delete job._id;
  try {
    const updatedJob = await updateDocument(
      jobId,
      { ...job, updatedAt: new Date() },
      DBCollectionsEnum.jobs
    );

    return updatedJob?._id as ObjectId;
  } catch (error) {
    throw error;
  }
};

export const handleUpdateJobStatus = async (
  jobId: string,
  status: string
): Promise<ObjectId> => {
  try {
    const updatedJob = await updateDocument(
      jobId,
      { status, updatedAt: new Date() },
      DBCollectionsEnum.jobs
    );

    return updatedJob?._id as ObjectId;
  } catch (error) {
    throw error;
  }
};

export const handleDeleteJob = async (jobId: string): Promise<void> => {
  try {
    await deleteDocument(jobId, DBCollectionsEnum.jobs);
  } catch (error) {
    throw error;
  }
};
