import { DBCollectionsEnum, database } from "../../models/mongoDb";

import { AggregationResult } from "../../models/types/database";
import { PagingInfo } from "src/models/types/api";

export const handleGetAllJobs = async (
  pageNumber: number = 1,
  pageSize: number = 20
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Sorting logic
    pipeline.push({
      $sort: { createdAt: -1 },
    });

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

    console.log("ℹ️  Fetched all jobs successfully", {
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
    console.error("❌ Failed to get All Jobs!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

const userService = {
  handleGetAllJobs,
};

export default userService;
