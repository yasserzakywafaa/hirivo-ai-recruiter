import { DBCollectionsEnum, database } from "../../models/mongoDb";
import { User, UserStatusEnum } from "../../models/types/user";
import {
  deleteDocument,
  updateDocument,
} from "../../models/mongoDb/crudOperations";

import { AggregationResult } from "../../models/types/database";
import { PagingInfo } from "../../models/types/api";

export const fetchAllUsers = async (pageNumber: number, pageSize: number) => {
  try {
    const pipeline: Record<string, any>[] = [];

    // Sorting logic
    pipeline.push({
      $sort: { createdAt: -1 },
    });

    // Add a field to check if companyId is valid
    pipeline.push({
      $addFields: {
        hasValidCompanyId: {
          $and: [
            { $ne: ["$companyId", ""] },
            { $ne: ["$companyId", null] },
            { $ne: ["$companyId", "undefined"] },
          ],
        },
      },
    });
    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.jobs,
        localField: "companyId",
        foreignField: "companyId",
        as: "jobs",
      },
    });

    pipeline.push({
      $addFields: {
        jobsCount: {
          $cond: {
            if: "$hasValidCompanyId",
            then: { $size: { $ifNull: ["$jobs", []] } },
            else: 0,
          },
        },
      },
    });

    pipeline.push({
      $lookup: {
        from: DBCollectionsEnum.companies,
        let: { userCompanyId: "$companyId" },
        pipeline: [
          {
            $addFields: {
              companyIdString: { $toString: "$_id" },
            },
          },
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$companyIdString", "$$userCompanyId"] },
                  { $ne: ["$$userCompanyId", ""] },
                  { $ne: ["$$userCompanyId", null] },
                  { $ne: ["$$userCompanyId", "undefined"] },
                ],
              },
            },
          },
          {
            $project: {
              companyIdString: 0,
            },
          },
        ],
        as: "company",
      },
    });
    // Unwind company and set default for users without company
    pipeline.push({
      $addFields: {
        company: {
          $cond: {
            if: "$hasValidCompanyId",
            then: { $arrayElemAt: ["$company", 0] },
            else: {},
          },
        },
      },
    });

    pipeline.push({
      $project: {
        jobs: 0,
        hasValidCompanyId: 0,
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

    const aggregationPipelineOutput = await database
      .collection(DBCollectionsEnum.users)
      .aggregate(pipeline)
      .toArray();

    const { metadata, results } =
      aggregationPipelineOutput[0] as AggregationResult;
    const totalCount = metadata[0] ? metadata[0].totalCount : 0;
    const totalPagesCount = pageSize ? Math.ceil(totalCount / pageSize) : 0;

    console.log("✅ Fetched all users successfully");

    const paging: PagingInfo = {
      pageNumber,
      pageSize,
      totalCount,
      totalPagesCount,
    };

    return { results, paging };
  } catch (error: any) {
    console.error("❌ Failed to get all users from db!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleBlockUser = async (userId: string): Promise<User | null> => {
  try {
    const user = (await updateDocument(
      userId,
      {
        status: UserStatusEnum.blocked,
      },
      DBCollectionsEnum.users
    )) as User | null;

    return user;
  } catch (error: any) {
    console.error("❌ Failed to block user!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleUnblockUser = async (
  userId: string
): Promise<User | null> => {
  try {
    const user = (await updateDocument(
      userId,
      { status: UserStatusEnum.active },
      DBCollectionsEnum.users
    )) as User | null;

    return user;
  } catch (error: any) {
    console.error("❌ Failed to unblock user!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

export const handleDeleteUser = async (userId: string): Promise<boolean> => {
  try {
    const user = await deleteDocument(userId, DBCollectionsEnum.users);

    if (!user) {
      throw new Error("❌ User not found!");
    }

    return user;
  } catch (error: any) {
    console.error("❌ Failed to delete user!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    throw error;
  }
};

const userService = {
  fetchAllUsers,
  handleBlockUser,
  handleUnblockUser,
  handleDeleteUser,
};

export default userService;
