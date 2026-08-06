import {
  AggregationResult,
  LanguageFilters,
  Company,
  Job,
  JobStatus,
  PagingInfo,
} from "../../models/types";
import { DBCollectionsEnum, database } from "../../models/mongoDb";

import { ObjectId } from "mongodb";

export const handleGetJobsByCompanyId = async (
  companyId: string,
  hasActiveFilters: boolean,
  filters: LanguageFilters,
  pageNumber: number = 1,
  pageSize: number = 20
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Sorting logic
    pipeline.push({
      $sort: hasActiveFilters
        ? { createdAt: -1 }
        : { languagePriority: 1, createdAt: -1 },
    });

    pipeline.unshift({ $match: { companyId: companyId } });

    // Lookup for updatedBy
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.users,
        localField: "updatedBy",
        foreignField: "userId",
        as: "updatedBy",
      },
    });
    // Lookup for createdBy
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.users,
        localField: "createdBy",
        foreignField: "userId",
        as: "createdBy",
      },
    });

    // Lookup for applications where jobId matches the job's _id converted to string
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.jobs_applications,
        let: { jobId: { $toString: "$_id" } },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$jobId", "$$jobId"],
              },
            },
          },
          {
            $project: {
              _id: 1, // Only return the _id field
            },
          },
        ],
        as: "applications",
      },
    });

    // Add createdBy and updatedBy as top-level fields from the lookup arrays
    pipeline.push({
      $addFields: {
        createdBy: {
          $concat: [
            { $arrayElemAt: ["$createdBy.name.givenName", 0] },
            " ",
            { $arrayElemAt: ["$createdBy.name.familyName", 0] },
          ],
        },
        updatedBy: {
          $concat: [
            { $arrayElemAt: ["$updatedBy.name.givenName", 0] },
            " ",
            { $arrayElemAt: ["$updatedBy.name.familyName", 0] },
          ],
        },
      },
    });

    // Pagination and metadata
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
      .collection(DBCollectionsEnum.jobs)
      .aggregate(pipeline);

    const aggregatedBlogs = await cursor.toArray();
    const { metadata, results } = aggregatedBlogs[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("ℹ️  Fetched jobs by company ID successfully", {
      filters,
      hasActiveFilters,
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
  } catch (error: any) {
    console.error("❌ Failed to get Jobs by Company ID!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleGetJobsByCompanySlug = async (
  companySlug: string
): Promise<{ jobs: Job[]; company: Company }> => {
  try {
    const company = (await database
      .collection(DBCollectionsEnum.companies)
      .findOne({ slug: companySlug })) as unknown as Company;

    if (!company) {
      throw new Error("❌ Company not found");
    }

    const jobs = (await database
      .collection(DBCollectionsEnum.jobs)
      .find({ companyId: company._id.toString() })
      .toArray()) as unknown as Job[];

    console.log("✅ Fetched jobs by company slug successfully");

    return {
      jobs,
      company,
    };
  } catch (error: any) {
    console.error("❌ Failed to get Jobs by Company Slug!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleGetJobById = async (jobId: string): Promise<Job> => {
  try {
    const job = await database.collection(DBCollectionsEnum.jobs).findOne({
      _id: new ObjectId(jobId),
    });

    if (!job) {
      throw new Error("Job not found");
    }

    return job as unknown as Job;
  } catch (error: any) {
    console.error("❌ Failed to get Job by ID!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleGetJobBySlug = async (jobSlug: string): Promise<Job> => {
  try {
    const job = await database.collection(DBCollectionsEnum.jobs).findOne({
      slug: jobSlug,
    });

    if (!job) {
      throw new Error("❌ Job not found");
    }

    console.log("✅ Fetched job by slug successfully");

    return job as unknown as Job;
  } catch (error: any) {
    console.error("❌ Failed to get Job by Slug!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

// Public endpoint: Get all active jobs (for SEO/sitemap purposes)
export const handleGetAllActiveJobs = async (): Promise<Job[]> => {
  try {
    const jobs = (await database
      .collection(DBCollectionsEnum.jobs)
      .find({ status: JobStatus.ACTIVE })
      .toArray()) as unknown as Job[];

    console.log(`✅ Fetched ${jobs.length} active jobs successfully`);

    return jobs;
  } catch (error: any) {
    console.error("❌ Failed to get all active jobs!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};
