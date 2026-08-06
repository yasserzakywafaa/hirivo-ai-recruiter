import { AggregationResult, Metadata } from "../../models/types";
import { DBCollectionsEnum, database } from "../../models/mongoDb";

import { PagingInfo } from "src/models/types/api";

export const handleGetAllInterviews = async (
  pageNumber: number = 1,
  pageSize: number = 20
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Sorting logic
    pipeline.push({
      $sort: { date: -1 },
    });

    pipeline.push({
      $addFields: {
        jobApplicationIdObjectId: { $toObjectId: "$jobApplicationId" },
      },
    });
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.interviews_evaluations,
        localField: "evaluationId",
        foreignField: "_id",
        as: "interviewEvaluation",
      },
    });
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.jobs_applications,
        localField: "jobApplicationIdObjectId",
        foreignField: "_id",
        as: "jobApplication",
      },
    });

    pipeline.push({
      $addFields: {
        jobApplication: {
          $arrayElemAt: ["$jobApplication", 0],
        },
        evaluationScore: {
          $arrayElemAt: ["$interviewEvaluation.overallScore", 0],
        },
      },
    });
    pipeline.push({
      $project: {
        _id: 1,
        interviewId: 1,
        date: 1,
        status: 1,
        companyId: 1,
        jobId: 1,
        jobDetails: 1,
        jobApplication: 1,
        evaluationScore: 1,
        "candidateInfo.firstName": 1,
        "candidateInfo.lastName": 1,
        videoInterview: 1,
      },
    });

    // Pagination and metadata
    pipeline.push({
      $facet: {
        metadata: [
          { $count: "totalCount" as unknown as Metadata["totalCount"] },
          { $addFields: { pageNumber, pageSize } },
        ],
        results: [{ $skip: (pageNumber - 1) * pageSize }, { $limit: pageSize }],
      },
    });
    const cursor = database
      .collection(DBCollectionsEnum.interviews)
      .aggregate(pipeline);

    const aggregatedInterviews = await cursor.toArray();
    const { metadata, results } = aggregatedInterviews[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("ℹ️  Fetched all interviews successfully", {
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
    console.error("❌ Failed to get All Interviews!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

const interviewService = {
  handleGetAllInterviews,
};

export default interviewService;
