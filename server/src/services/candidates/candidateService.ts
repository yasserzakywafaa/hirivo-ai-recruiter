import {
  AggregationResult,
  LanguageFilters,
  Candidate,
  CandidateStatus,
  JobApplication,
  PagingInfo,
} from "../../models/types";
import { CandidateInfo, RelevancyCheck } from "../interview/interviewService";
import {
  DBCollectionsEnum,
  database,
  getAggregatedDocumentsFromDb,
  getDocumentByQueryFromDb,
  saveToDb,
} from "../../models/mongoDb";
import {
  GCStorageDestinationType,
  uploadFileToGCS,
} from "../googleCloudStorage";
import {
  deleteDocument,
  updateDocument,
} from "../../models/mongoDb/crudOperations";

import { ObjectId } from "mongodb";
import { createTempFileFromBuffer } from "../../utils/fileSystem";

export const handleFetchAllCandidates = async (
  pageNumber: number,
  pageSize: number
) => {
  const candidates = await getDocumentByQueryFromDb(
    {
      pageNumber,
      pageSize,
    },
    DBCollectionsEnum.candidates
  );
  return candidates;
};

export const handleFetchCandidatesByCompanyId = async (
  companyId: string,
  hasActiveFilters: boolean,
  filters: LanguageFilters,
  pageNumber: number = 1,
  pageSize: number = 20
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Match candidates for the specific company
    pipeline.push({ $match: { companyId: companyId } });

    // Sorting logic
    pipeline.push({
      $sort: hasActiveFilters ? { createdAt: -1 } : { createdAt: -1 },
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
      .collection(DBCollectionsEnum.candidates)
      .aggregate(pipeline);

    const aggregatedCandidates = await cursor.toArray();
    const { metadata, results } = aggregatedCandidates[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched candidates by company ID successfully", {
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
    console.error("❌ Failed to get Candidates by Company ID!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleFetchCandidatesByCompanyIdWithJobDetails = async (
  companyId: string,
  hasActiveFilters: boolean,
  filters: LanguageFilters,
  pageNumber: number = 1,
  pageSize: number = 20
): Promise<AggregationResult> => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Match candidates for the specific company
    pipeline.push({ $match: { companyId: companyId } });

    // Sorting logic
    pipeline.push({
      $sort: hasActiveFilters ? { createdAt: -1 } : { createdAt: -1 },
    });

    // Lookup all job applications for the candidate
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.jobs_applications,
        localField: "_id",
        foreignField: "candidateId",
        as: "jobApplications",
      },
    });

    // Get the latest job application (most recent by createdAt)
    pipeline.push({
      $addFields: {
        latestJobApplication: {
          $cond: {
            if: { $gt: [{ $size: "$jobApplications" }, 0] },
            then: {
              $arrayElemAt: [
                {
                  $slice: [
                    {
                      $sortArray: {
                        input: "$jobApplications",
                        sortBy: { createdAt: -1 },
                      },
                    },
                    1,
                  ],
                },
                -1,
              ],
            },
            else: null,
          },
        },
      },
    });

    // Lookup the job details from the latest job application
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.jobs,
        let: { jobId: "$latestJobApplication.jobId" },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", { $toObjectId: "$$jobId" }],
              },
            },
          },
        ],
        as: "latestJob",
      },
    });

    // Convert latestJob array to single object (or null)
    pipeline.push({
      $addFields: {
        latestJob: {
          $cond: {
            if: { $gt: [{ $size: "$latestJob" }, 0] },
            then: { $arrayElemAt: ["$latestJob", 0] },
            else: null,
          },
        },
      },
    });

    // Clean up temporary fields
    pipeline.push({
      $project: {
        jobApplications: 0,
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
      .collection(DBCollectionsEnum.candidates)
      .aggregate(pipeline);

    const aggregatedCandidates = await cursor.toArray();
    const { metadata, results } = aggregatedCandidates[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched candidates by company ID successfully", {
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
    console.error("❌ Failed to get Candidates by Company ID!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleFetchCandidateJobApplications = async (
  candidateId: string
): Promise<JobApplication[]> => {
  const pipeline: Record<string, any>[] = [];

  // Match job applications for the specific candidate
  pipeline.push({
    $match: {
      candidateId: new ObjectId(candidateId),
    },
  });
  pipeline.push({
    $addFields: {
      jobIdObjectId: { $toObjectId: "$jobId" },
    },
  });
  pipeline.push({
    $lookup: {
      from: DBCollectionsEnum.jobs,
      localField: "jobIdObjectId",
      foreignField: "_id",
      as: "job",
    },
  });
  pipeline.push({
    $unwind: "$job",
  });
  pipeline.push({
    $project: {
      jobIdObjectId: 0,
    },
  });

  // Sort by creation date (newest first)
  pipeline.push({
    $sort: { createdAt: -1 },
  });

  const jobApplications = await getAggregatedDocumentsFromDb<JobApplication>(
    pipeline,
    DBCollectionsEnum.jobs_applications
  );

  return jobApplications;
};

export const handleGetCandidateById = async (
  candidateId: string
): Promise<Candidate> => {
  const candidate = await getDocumentByQueryFromDb(
    { _id: new ObjectId(candidateId) },
    DBCollectionsEnum.candidates
  );
  return candidate as unknown as Candidate;
};

export const handleCheckIfCandidateExists = async (
  candidateInfo: CandidateInfo
) => {
  const candidate = await getDocumentByQueryFromDb(
    {
      email: candidateInfo.email,
      firstName: candidateInfo.firstName,
      lastName: candidateInfo.lastName,
    },
    DBCollectionsEnum.candidates
  );

  return candidate;
};

export const handleAddNewCandidate = async (
  candidateInfo: CandidateInfo,
  resumeFile: Express.Multer.File
) => {
  const relevancy = candidateInfo.candidateRelevancy as RelevancyCheck;
  const candidateFullInfo: Candidate = {
    firstName: candidateInfo.firstName,
    lastName: candidateInfo.lastName,
    email: candidateInfo.email ?? "",
    phone: candidateInfo.phone ?? "",
    pictureUrl: candidateInfo.pictureUrl ?? "",
    candidateResume: {
      resumeUrl: "",
      resumeOriginalName: candidateInfo.resumeOriginalName ?? "",
      resumeParsedText: candidateInfo.resumeParsedText,
    },
    status:
      relevancy.isRelevant === false
        ? CandidateStatus.NOT_MATCHED
        : CandidateStatus.PENDING_INTERVIEW,
    createdAt: new Date(),
    updatedAt: new Date(),
    companyId: candidateInfo.companyId,
    candidateRelevancy: {
      isRelevant: relevancy.isRelevant,
      reason: relevancy.reason,
      score: relevancy.score,
    },
    overallScore: null,
  };

  try {
    const newCandidateId = await saveToDb(
      candidateFullInfo,
      DBCollectionsEnum.candidates
    );

    // Create temporary file from buffer
    const { tempFilePath, cleanup } = createTempFileFromBuffer(
      resumeFile,
      "resume"
    );
    // Upload the resume file to Google Cloud Storage
    const resumeUrl = await uploadFileToGCS({
      localFilePath: tempFilePath,
      id: newCandidateId.toString(),
      destinationType: GCStorageDestinationType.RESUME,
      filename: resumeFile.originalname,
    });
    // Cleanup the temporary file
    cleanup();

    // Update the candidate with the resume URL
    await updateDocument(
      newCandidateId.toString(),
      {
        candidateResume: {
          ...candidateFullInfo.candidateResume,
          resumeUrl,
        },
      },
      DBCollectionsEnum.candidates
    );

    return newCandidateId;
  } catch (error: any) {
    console.error("❌ Failed to add new candidate!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleDeleteCandidate = async (candidateId: string) => {
  await deleteDocument(candidateId, DBCollectionsEnum.candidates);
  console.log("✅ Candidate deleted successfully");
};
