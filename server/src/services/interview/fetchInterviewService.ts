import { AggregationResult, PagingInfo } from "../../models/types";
import { DBCollectionsEnum, database } from "../../models/mongoDb";

import { Metadata } from "openai/resources/shared";
import { ObjectId } from "mongodb";
import { SessionInterviewWithDetails } from "./interviewService";

export const fetchAllInterviewsFromDb = async (
  pageNumber: number = 1,
  pageSize: number = 20
) => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Filtering logic
    pipeline.push({
      $match: {
        "videoInterview.conversation.status": {
          $eq: "ended",
        },
      },
    });

    // Sorting logic
    pipeline.push({
      $sort: { date: -1 },
    });

    pipeline.push({
      $project: {
        _id: 1,
        interviewId: 1,
        date: 1,
        "candidateInfo.firstName": 1,
        "candidateInfo.lastName": 1,
        "jobDetails.jobTitle": 1,
        "videoInterview.conversation.conversationName": 1,
        "videoInterview.conversation.status": 1,
      },
    });

    // Pagination and metadata
    pipeline.push({
      $facet: {
        metadata: [
          { $count: "totalCount" as Metadata["totalCount"] },
          { $addFields: { pageNumber, pageSize } },
        ],
        // results: [{ $skip: (pageNumber - 1) * pageSize }, { $limit: pageSize }],
        results: [],
      },
    });

    const aggregationPipelineOutput = await database
      .collection(DBCollectionsEnum.interviews)
      .aggregate(pipeline)
      .toArray();

    const { metadata, results } =
      aggregationPipelineOutput[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched all interviews successfully");

    const paging: PagingInfo = {
      pageNumber,
      pageSize,
      totalCount,
      totalPagesCount,
    };

    return { results, paging };
  } catch (error) {
    console.error("❌ Failed to get all interviews from db!", {
      error,
    });
    throw new Error("❌ Failed to get all interviews from db!", {
      cause: error,
    });
  }
};

export const fetchAllPublicInterviewsFromDb = async (
  pageNumber: number = 1,
  pageSize: number = 20
) => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Filtering logic - only get interviews that don't have companyId, jobId, or userId
    // These are demo interviews from the demo page
    pipeline.push({
      $match: {
        "videoInterview.conversation.status": {
          $eq: "ended",
        },
        $and: [
          {
            $or: [
              { companyId: { $exists: false } },
              { companyId: null },
              { companyId: "" },
            ],
          },
          {
            $or: [
              { jobId: { $exists: false } },
              { jobId: null },
              { jobId: "" },
            ],
          },
          {
            $or: [
              { userId: { $exists: false } },
              { userId: null },
              { userId: "" },
            ],
          },
          {
            $or: [
              { jobApplicationId: { $exists: false } },
              { jobApplicationId: null },
              { jobApplicationId: "" },
            ],
          },
        ],
      },
    });

    // Sorting logic
    pipeline.push({
      $sort: { date: -1 },
    });

    pipeline.push({
      $project: {
        _id: 1,
        interviewId: 1,
        date: 1,
        "candidateInfo.firstName": 1,
        "candidateInfo.lastName": 1,
        "jobDetails.jobTitle": 1,
        "videoInterview.conversation.conversationName": 1,
        "videoInterview.conversation.status": 1,
      },
    });

    // Pagination and metadata
    pipeline.push({
      $facet: {
        metadata: [
          { $count: "totalCount" as Metadata["totalCount"] },
          { $addFields: { pageNumber, pageSize } },
        ],
        // results: [{ $skip: (pageNumber - 1) * pageSize }, { $limit: pageSize }],
        results: [],
      },
    });

    const aggregationPipelineOutput = await database
      .collection(DBCollectionsEnum.interviews)
      .aggregate(pipeline)
      .toArray();

    const { metadata, results } =
      aggregationPipelineOutput[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched all public interviews successfully");

    const paging: PagingInfo = {
      pageNumber,
      pageSize,
      totalCount,
      totalPagesCount,
    };

    return { results, paging };
  } catch (error) {
    console.error("❌ Failed to get all interviews from db!", {
      error,
    });
    throw new Error("❌ Failed to get all interviews from db!", {
      cause: error,
    });
  }
};

export const fetchInterviewWithDetailsById = async (interviewId: string) => {
  try {
    const pipeline: any[] = [];

    // Match a specific interview by its ID, ensuring it's ended and has a transcriptId
    pipeline.push({
      $match: {
        _id: new ObjectId(interviewId),
        "videoInterview.conversation.status": {
          $eq: "ended",
        },
        transcriptId: {
          $exists: true,
          $ne: null,
        },
      },
    });

    // Lookup the associated transcript document
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.interviews_transcripts,
        localField: "transcriptId",
        foreignField: "_id",
        as: "interviewTranscript",
      },
    });

    // Lookup the associated evaluation document
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.interviews_evaluations,
        localField: "evaluationId",
        foreignField: "_id",
        as: "interviewEvaluation",
      },
    });

    // Add transcript and evaluation as top-level fields from the lookup arrays
    pipeline.push({
      $addFields: {
        transcript: {
          $arrayElemAt: ["$interviewTranscript.properties.transcript", 0],
        },
        evaluation: { $arrayElemAt: ["$interviewEvaluation", 0] },
      },
    });

    // Project to remove the temporary lookup arrays, keeping all original interview fields
    // and the newly added transcript and evaluation fields.
    pipeline.push({
      $project: {
        interviewTranscript: 0, // Remove the array from lookup
        interviewEvaluation: 0, // Remove the array from lookup
      },
    });

    const results = await database
      .collection(DBCollectionsEnum.interviews)
      .aggregate(pipeline)
      .toArray();

    if (results.length > 0) {
      console.log(
        `✅ Fetched interview ${interviewId} with details successfully.`
      );
      return results[0] as SessionInterviewWithDetails; // Return the single document
    } else {
      console.log(
        `ℹ️ Interview ${interviewId} not found or did not meet criteria.`
      );
      return null; // Return null if no document is found
    }
  } catch (error) {
    console.error(
      `❌ Failed to get interview ${interviewId} with details from db!`,
      {
        error,
      }
    );
    throw new Error(
      `❌ Failed to get interview ${interviewId} with details from db!`,
      {
        cause: error,
      }
    );
  }
};

export const fetchInterviewsByCompanyId = async (
  companyId: string,
  pageNumber: number = 1,
  pageSize: number = 20
) => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Company filtering logic - match interviews for the specific company
    pipeline.push({
      $match: {
        companyId: companyId,
        "videoInterview.conversation.status": {
          $eq: "ended",
        },
      },
    });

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
          { $count: "totalCount" as Metadata["totalCount"] },
          { $addFields: { pageNumber, pageSize } },
        ],
        results: [{ $skip: (pageNumber - 1) * pageSize }, { $limit: pageSize }],
      },
    });

    const aggregationPipelineOutput = await database
      .collection(DBCollectionsEnum.interviews)
      .aggregate(pipeline)
      .toArray();

    const { metadata, results } =
      aggregationPipelineOutput[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log(`✅ Fetched interviews for company ${companyId} successfully`);

    const paging: PagingInfo = {
      pageNumber,
      pageSize,
      totalCount,
      totalPagesCount,
    };

    return { results, paging };
  } catch (error: any) {
    console.error(
      `❌ Failed to get interviews for company ${companyId} from db!`,
      {
        errorMessage: error.message,
        errorName: error.name,
      }
    );
    throw error;
  }
};
