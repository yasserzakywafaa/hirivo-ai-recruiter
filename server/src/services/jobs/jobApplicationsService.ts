import {
  AggregationResult,
  JobApplication,
  JobApplicationStatus,
  PagingInfo,
} from "../../models/types";
import { DBCollectionsEnum, database } from "../../models/mongoDb";

import { ObjectId } from "mongodb";
import { updateDocument } from "../../models/mongoDb/crudOperations";

export interface JobApplicationFilters {
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}

export const handleGetAllJobApplicationsByJobId = async (
  jobId: string,
  pageNumber: number,
  pageSize: number,
  filters?: JobApplicationFilters
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Base match filter for jobId
    const matchFilter: any = { jobId };

    // Add status filter if provided
    if (filters?.status) {
      matchFilter.status = filters.status;
    }

    pipeline.push({ $match: matchFilter });

    // Build sort configuration
    let sortConfig: any = { createdAt: -1 }; // Default sort

    if (filters?.sortBy && filters?.sortOrder) {
      const sortOrder = filters.sortOrder === "desc" ? -1 : 1;

      switch (filters.sortBy) {
        case "resumeScore":
          sortConfig = { "relevancy.score": sortOrder };
          break;
        case "interviewScore":
          sortConfig = { interviewScore: sortOrder };
          break;
        default:
          // Keep default sort
          break;
      }
    }

    pipeline.push({ $sort: sortConfig });

    pipeline.push({
      $facet: {
        metadata: [
          { $count: "totalCount" },
          { $addFields: { pageNumber, pageSize } },
        ],
        results: [{ $skip: (pageNumber - 1) * pageSize }, { $limit: pageSize }],
      },
    });

    const cursor = database
      .collection(DBCollectionsEnum.jobs_applications)
      .aggregate(pipeline);

    const aggregatedCandidates = await cursor.toArray();
    const { metadata, results } = aggregatedCandidates[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched job applications by job ID successfully", {
      jobId,
      filters,
      metadata,
      totalPagesCount,
    });
    const paging: PagingInfo = {
      pageNumber,
      pageSize,
      totalCount,
      totalPagesCount,
    };

    return {
      metadata,
      results,
      paging,
    };
  } catch (error) {
    console.error("❌ Failed to fetch job applications:", error);
    throw error;
  }
};

export const handleGetJobApplicationsByCompanyId = async (
  companyId: string
): Promise<JobApplication[]> => {
  try {
    const applications = await database
      .collection(DBCollectionsEnum.jobs_applications)
      .find({ companyId })
      .sort({ appliedAt: -1 }) // Most recent first
      .toArray();

    return applications as unknown as JobApplication[];
  } catch (error) {
    console.error("❌ Failed to fetch company job applications:", error);
    throw error;
  }
};

export const handleGetJobApplicationById = async (
  applicationId: string
): Promise<JobApplication | null> => {
  try {
    const application = await database
      .collection(DBCollectionsEnum.jobs_applications)
      .findOne({ _id: new ObjectId(applicationId) });

    return application as unknown as JobApplication;
  } catch (error) {
    console.error("❌ Failed to fetch job application:", error);
    throw error;
  }
};

export const handleGetJobApplicationsWithFilters = async (filters: {
  companyId?: string;
  jobId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  offset?: number;
}): Promise<{ applications: JobApplication[]; total: number }> => {
  try {
    const query: any = {};

    if (filters.companyId) query.companyId = filters.companyId;
    if (filters.jobId) query.jobId = filters.jobId;

    if (filters.dateFrom || filters.dateTo) {
      query.appliedAt = {};
      if (filters.dateFrom) query.appliedAt.$gte = filters.dateFrom;
      if (filters.dateTo) query.appliedAt.$lte = filters.dateTo;
    }

    const total = await database
      .collection(DBCollectionsEnum.jobs_applications)
      .countDocuments(query);

    const applications = await database
      .collection(DBCollectionsEnum.jobs_applications)
      .find(query)
      .sort({ appliedAt: -1 })
      .skip(filters.offset || 0)
      .limit(filters.limit || 50)
      .toArray();

    return {
      applications: applications as unknown as JobApplication[],
      total,
    };
  } catch (error) {
    console.error("❌ Failed to fetch filtered job applications:", error);
    throw error;
  }
};

export const handleDeleteJobApplication = async (
  applicationId: string
): Promise<void> => {
  try {
    await database.collection(DBCollectionsEnum.jobs_applications).deleteOne({
      _id: new ObjectId(applicationId),
    });
  } catch (error: any) {
    console.error("❌ Failed to delete job application:", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleUpdateJobApplicationStatus = async (
  jobApplicationId: string,
  status: JobApplicationStatus
): Promise<JobApplication> => {
  try {
    const updatedJobApplication = await updateDocument(
      jobApplicationId,
      {
        status,
        updatedAt: new Date(),
      },
      DBCollectionsEnum.jobs_applications
    );

    console.log("✅ Job application status updated successfully", {
      jobApplicationId,
      status,
    });

    return updatedJobApplication as unknown as JobApplication;
  } catch (error: any) {
    console.error("❌ Failed to update job application status!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw new Error(error.message);
  }
};

const fetchJobApplicationsService = {
  handleGetAllJobApplicationsByJobId,
  handleGetJobApplicationsByCompanyId,
  handleGetJobApplicationById,
  handleGetJobApplicationsWithFilters,
  handleDeleteJobApplication,
  handleUpdateJobApplicationStatus,
};

export default fetchJobApplicationsService;
