import {
  Collection,
  Db,
  DeleteResult,
  Document,
  Filter,
  InsertManyResult,
  MongoClient,
  ObjectId,
  WithId,
} from "mongodb";
import {
  createBulkDocuments,
  createDocument,
  readDocument,
  readDocumentByField,
  readDocumentByQuery,
  readMultipleDocumentsByQuery,
  updateDocument,
} from "./crudOperations";

import CONFIG from "../../config";
import { User } from "../types";

let dbClient: MongoClient;
let database: Db;
const { IS_DEV, MONGODB_URI_DEV, IS_PROD, MONGODB_URI_PROD, MONGODB_URI } =
  CONFIG;

export enum DBNamesEnum {
  app_dev = "hirivo_dev",
  app_prod = "hirivo_prod",
}

export enum DBCollectionsEnum {
  candidates = "candidates",
  companies = "companies",
  interviews = "interviews",
  interviews_transcripts = "interviews_transcripts",
  interviews_analysis = "interviews_analysis",
  interviews_evaluations = "interviews_evaluations",
  interviews_personas = "interviews_personas",
  interviews_replicas = "interviews_replicas",
  jobs = "jobs",
  jobs_applications = "jobs_applications",
  sales_contacts = "sales_contacts",
  users = "users",
}

const getMongoDbUri = (): string => {
  if (IS_DEV && MONGODB_URI_DEV) {
    return MONGODB_URI_DEV;
  }

  if (IS_PROD && MONGODB_URI_PROD) {
    return MONGODB_URI_PROD;
  }

  return MONGODB_URI ?? "";
};

const getDatabaseName = (): string => {
  return IS_DEV ? DBNamesEnum.app_dev : DBNamesEnum.app_prod;
};

const databaseInit = async () => {
  const uri = getMongoDbUri();
  dbClient = new MongoClient(uri);

  try {
    await dbClient.connect();
    const dbName = getDatabaseName();
    database = dbClient.db(dbName);

    console.info("✅ Connected to MongoDB Atlas", { dbName });

    await createCollections();
    await createIndexes();
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB Atlas", error);
  }
};

const createCollections = async () => {
  const collections = Object.keys(DBCollectionsEnum);

  for (const collectionName of collections) {
    const collection = await database
      .listCollections({ name: collectionName })
      .toArray();
    if (collection.length === 0) {
      await database.createCollection(collectionName);
      console.info(`✅ Collection '${collectionName}' created`);
    } else {
      console.info(`-- ℹ️  Collection '${collectionName}' already exists`);
    }
  }
};

const createIndexes = async () => {
  const createIndexSafely = async (
    collection: Collection,
    indexSpec: any,
    options: any
  ) => {
    try {
      await collection.createIndex(indexSpec, options);
    } catch (error: any) {
      if (error.code === 85 || error.message.includes("Index already exists")) {
        // Index already exists, skip silently
        return;
      }
      throw error; // Re-throw other errors
    }
  };

  try {
    // Users
    const users = database.collection(DBCollectionsEnum.users);
    await createIndexSafely(
      users,
      { userId: 1 },
      { unique: true, background: true, name: "users_userId_index" }
    );
    await createIndexSafely(
      users,
      { email: 1 },
      { unique: true, background: true, name: "users_email_index" }
    );
    await createIndexSafely(
      users,
      { createdAt: -1 },
      { background: true, name: "users_createdAt_index" }
    );
    await createIndexSafely(
      users,
      { status: 1 },
      { background: true, name: "users_status_index" }
    );
    await createIndexSafely(
      users,
      { role: 1 },
      { background: true, name: "users_role_index" }
    );
    await createIndexSafely(
      users,
      { isPaidUser: 1 },
      { background: true, name: "users_isPaidUser_index" }
    );
    await createIndexSafely(
      users,
      { picture: 1 },
      { background: true, name: "users_picture_index" }
    );
    await createIndexSafely(
      users,
      { companyId: 1 },
      { background: true, name: "users_companyId_index" }
    );

    // Companies
    const companies = database.collection(DBCollectionsEnum.companies);
    await createIndexSafely(
      companies,
      { slug: 1 },
      { unique: true, background: true, name: "companies_slug_index" }
    );
    await createIndexSafely(
      companies,
      { name: 1 },
      { background: true, name: "companies_name_index" }
    );
    await createIndexSafely(
      companies,
      { createdAt: -1 },
      { background: true, name: "companies_createdAt_index" }
    );

    // Jobs
    const jobs = database.collection(DBCollectionsEnum.jobs);
    await createIndexSafely(
      jobs,
      { slug: 1 },
      { unique: true, background: true, name: "jobs_slug_index" }
    );
    await createIndexSafely(
      jobs,
      { companyId: 1 },
      { background: true, name: "jobs_companyId_index" }
    );
    await createIndexSafely(
      jobs,
      { createdAt: -1 },
      { background: true, name: "jobs_createdAt_index" }
    );
    await createIndexSafely(
      jobs,
      { status: 1 },
      { background: true, name: "jobs_status_index" }
    );
    await createIndexSafely(
      jobs,
      { companyId: 1, createdAt: -1 },
      { background: true, name: "jobs_companyId_createdAt_index" }
    );

    // Interviews
    const interviews = database.collection(DBCollectionsEnum.interviews);
    await createIndexSafely(
      interviews,
      { jobId: 1 },
      { background: true, name: "interviews_jobId_index" }
    );
    await createIndexSafely(
      interviews,
      { createdAt: -1 },
      { background: true, name: "interviews_createdAt_index" }
    );

    // Candidates
    const candidates = database.collection(DBCollectionsEnum.candidates);
    await createIndexSafely(
      candidates,
      { email: 1, firstName: 1, lastName: 1 },
      {
        unique: true,
        background: true,
        name: "candidates_email_firstName_lastName_index",
      }
    );
    await createIndexSafely(
      candidates,
      { jobId: 1 },
      { background: true, name: "candidates_jobId_index" }
    );
    await createIndexSafely(
      candidates,
      { createdAt: -1 },
      { background: true, name: "candidates_createdAt_index" }
    );

    // Job Applications
    const jobApplications = database.collection(
      DBCollectionsEnum.jobs_applications
    );
    await createIndexSafely(
      jobApplications,
      { jobId: 1 },
      { background: true, name: "job_applications_jobId_index" }
    );
    await createIndexSafely(
      jobApplications,
      { candidateId: 1 },
      { background: true, name: "job_applications_candidateId_index" }
    );
    await createIndexSafely(
      jobApplications,
      { companyId: 1 },
      { background: true, name: "job_applications_companyId_index" }
    );
    await createIndexSafely(
      jobApplications,
      { email: 1 },
      { background: true, name: "job_applications_email_index" }
    );
    await createIndexSafely(
      jobApplications,
      { status: 1 },
      { background: true, name: "job_applications_status_index" }
    );
    await createIndexSafely(
      jobApplications,
      { appliedAt: -1 },
      { background: true, name: "job_applications_appliedAt_index" }
    );
    await createIndexSafely(
      jobApplications,
      { createdAt: -1 },
      { background: true, name: "job_applications_createdAt_index" }
    );
    await createIndexSafely(
      jobApplications,
      { jobId: 1, candidateId: 1 },
      {
        unique: true,
        background: true,
        name: "job_applications_job_candidate_unique",
      }
    );
    await createIndexSafely(
      jobApplications,
      { companyId: 1, appliedAt: -1 },
      { background: true, name: "job_applications_company_appliedAt_index" }
    );

    console.log("✅ All database indexes created successfully");
  } catch (error) {
    console.error("❌ Error creating index:", error);
  }
};

const closeDatabase = async () => {
  if (dbClient) {
    await dbClient.close();
    console.info("✅ Database connection closed");
  }
};

// // Data Handling
const getDocumentFromDb = async (
  docId: ObjectId,
  collectionName: DBCollectionsEnum
) => {
  try {
    const document = await readDocument(docId, collectionName);

    return document;
  } catch (error) {
    throw new Error("❌ Error saving user data to DB", { cause: error });
  }
};

const getBulkDocumentsFromDb = async (
  query: Record<string, any>,
  collectionName: DBCollectionsEnum,
  p0?: { projection: { interviewId: number; _id: number } }
) => {
  try {
    const document = await readMultipleDocumentsByQuery(query, collectionName);

    return document;
  } catch (error) {
    throw new Error("❌ Error saving user data to DB", { cause: error });
  }
};

const getDocumentByFieldFromDb = async (
  field: string,
  value: string,
  collectionName: DBCollectionsEnum
) => {
  try {
    const document = await readDocumentByField(field, value, collectionName);

    return document;
  } catch (error) {
    throw error;
  }
};

const getDocumentByQueryFromDb = async (
  query: Record<string, any>,
  collectionName: DBCollectionsEnum
) => {
  try {
    const document = await readDocumentByQuery(query, collectionName);

    return document;
  } catch (error) {
    throw error;
  }
};

export const getDocumentsByQueryFromDb = async <T extends Document = Document>(
  query: Filter<T>,
  collectionName: DBCollectionsEnum
): Promise<WithId<T>[]> => {
  try {
    const collection: Collection<T> = database.collection<T>(collectionName);
    const documents = await collection.find(query).toArray();

    return documents;
  } catch (error) {
    console.error(
      `❌ Error fetching documents from ${collectionName} with query ${JSON.stringify(
        query
      )}:`,
      error
    );
    // Re-throw the error so the calling function's catch block can handle it
    throw new Error(
      `❌ Failed to fetch documents by query from ${collectionName}`
    );
  }
};

const getAggregatedDocumentsFromDb = async <T extends Document = Document>(
  pipeline: any[],
  collectionName: DBCollectionsEnum
): Promise<T[]> => {
  try {
    if (!database) {
      throw new Error(
        "❌ Database is not initialized. Call databaseInit() first."
      );
    }

    const collection: Collection<T> = database.collection<T>(collectionName);
    const cursor = collection.aggregate(pipeline);
    const documents = await cursor.toArray();

    return documents as T[];
  } catch (error) {
    console.error(
      `❌ Error executing aggregation pipeline on ${collectionName}:`,
      error
    );
    throw new Error(
      `❌ Failed to execute aggregation pipeline on ${collectionName}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const deleteDocumentByQuery = async (
  query: Filter<Document>,
  collectionName: DBCollectionsEnum | string
): Promise<DeleteResult> => {
  if (!query || Object.keys(query).length === 0) {
    throw new Error("❌ Deletion query cannot be empty.");
  }

  // Optional: Add extra logging for debugging (consider sensitive data in queries)
  console.log(
    `Attempting deleteOne in collection "${collectionName}" with query:`,
    JSON.stringify(query)
  );

  try {
    if (!database) {
      throw new Error(
        "❌ Database is not initialized. Call databaseInit() first."
      );
    }
    const collection: Collection = database.collection(collectionName);
    const result: DeleteResult = await collection.deleteOne(query);

    if (result.deletedCount === 1) {
      console.log(
        `✅ Successfully deleted 1 document from "${collectionName}" matching query.`
      );
    } else {
      console.log(
        `ℹ️ No document found in "${collectionName}" matching query for deletion.`
      );
    }

    return result; // Contains { acknowledged: boolean, deletedCount: number }
  } catch (error) {
    console.error(
      `❌ Database error during deleteOne in "${collectionName}" with query ${JSON.stringify(
        query
      )}:`,
      error
    );
    // Re-throw the error to be handled by the calling controller
    throw new Error(
      `Failed to delete document from ${collectionName}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

const saveToDb = async (
  data: any,
  collectionName: DBCollectionsEnum = DBCollectionsEnum.interviews
): Promise<ObjectId> => {
  try {
    const dataId: ObjectId = await createDocument(data, collectionName);
    console.log("✅ Data saved to DB successfully");

    return dataId;
  } catch (error) {
    throw new Error("❌ Error saving data to DB", { cause: error });
  }
};

const saveBulkDocsToDb = async (
  data: any[],
  collectionName: DBCollectionsEnum
): Promise<InsertManyResult<Document>> => {
  try {
    console.log("🧮 Saving Documents in Bulk to Database 🧮");
    const documents: InsertManyResult<Document> = await createBulkDocuments(
      data,
      collectionName
    );
    console.log("✅ Document saved in Bulk to DB successfully");

    return documents;
  } catch (error) {
    throw new Error("❌ Error saving document in bulk to DB", { cause: error });
  }
};

const saveFileDataToDb = async (
  id: string,
  audioFileName: string,
  audioFileS3Uri: string
): Promise<void> => {
  try {
    const audioFile = {
      fileName: audioFileName,
      url: audioFileS3Uri,
      createdAt: new Date(),
    };

    await updateDocument(id, { audioFile }, DBCollectionsEnum.interviews);

    console.log("✅ File saved to DB successfully");
  } catch (error) {
    console.error("❌ Error saving file data to DB", error);
  }
};

const saveUserDataToDb = async (user: User): Promise<ObjectId | undefined> => {
  try {
    const newUserId = await createDocument(user, DBCollectionsEnum.users);
    console.log("✅ User saved to DB successfully");
    return newUserId;
  } catch (error) {
    throw new Error("❌ Error saving user data to DB", { cause: error });
  }
};

const updateUserInDb = async (
  userId: string,
  updatedUserData: Partial<User>
): Promise<WithId<Document> | undefined> => {
  try {
    const updatedUser = await updateDocument(
      userId,
      updatedUserData,
      DBCollectionsEnum.users
    );

    if (!updatedUser) throw new Error("User not found or update failed");

    console.log("✅ User updated in DB successfully!");

    return updatedUser;
  } catch (error) {
    throw new Error("❌ Error updating user data in DB", { cause: error });
  }
};

export {
  dbClient,
  database,
  databaseInit,
  getMongoDbUri,
  getDatabaseName,
  closeDatabase,
  getDocumentFromDb,
  getBulkDocumentsFromDb,
  getDocumentByFieldFromDb,
  getDocumentByQueryFromDb,
  getAggregatedDocumentsFromDb,
  saveToDb,
  saveBulkDocsToDb,
  saveFileDataToDb,
  saveUserDataToDb,
  updateUserInDb,
};
