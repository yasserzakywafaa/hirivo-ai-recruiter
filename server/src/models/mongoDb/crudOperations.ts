import { DBCollectionsEnum, database } from ".";

import { ObjectId } from "mongodb";

// Create a new document
export const createDocument = async (
  data: any,
  collectionName: DBCollectionsEnum
) => {
  const collection = database.collection(collectionName);
  const result = await collection.insertOne(data);

  return result.insertedId;
};

// Find and upsert - returns existing document or creates new one
export const findOneAndUpsert = async (
  filter: Record<string, any>,
  data: any,
  collectionName: DBCollectionsEnum
) => {
  try {
    const collection = database.collection(collectionName);
    // First, check if document already exists
    const existingDocument = await collection.findOne(filter);
    const wasCreated = !existingDocument;

    // Try to find and update existing document, or insert if not found
    const result = await collection.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          ...data,
          createdAt: new Date(),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    if (!result) {
      throw new Error("❌ Upsert operation failed - no result returned");
    }

    return {
      document: result,
      wasCreated,
    };
  } catch (error) {
    throw new Error("❌ Failed to find or create document!", { cause: error });
  }
};

// Read a document by ID
export const readDocument = async (
  docId: any,
  collectionName: DBCollectionsEnum
) => {
  const documents = database.collection(collectionName);
  const document = await documents.findOne({ _id: docId });

  return document;
};

// Read a document by ID
export const readDocumentByField = async (
  field: string,
  value: string,
  collectionName: DBCollectionsEnum
) => {
  try {
    const documents = database.collection(collectionName);
    const document = await documents.findOne({ [field]: value });

    return document;
  } catch (error) {
    throw new Error("❌ Failed to get document by field!", { cause: error });
  }
};

// Read a document by query
export const readDocumentByQuery = async (
  query: Record<string, any>,
  collectionName: DBCollectionsEnum
) => {
  try {
    const documents = database.collection(collectionName);
    const document = await documents.findOne(query, {
      sort: { createdAt: -1 },
    });

    return document;
  } catch (error) {
    throw new Error("❌ Failed to get document by query!", { cause: error });
  }
};

// Update a document by ID
export const updateDocument = async <T>(
  docId: string,
  fieldsToUpdate: Partial<T>,
  collectionName: DBCollectionsEnum
) => {
  try {
    const documents = database.collection(collectionName);
    const results = await documents.findOneAndUpdate(
      { _id: new ObjectId(docId) },
      { $set: fieldsToUpdate },
      { returnDocument: "after" }
    );
    console.log(`✅ Document updated in collection: ${collectionName}.`);

    return results;
  } catch (error) {
    console.error(`❌ Error updating document:`, error);
    throw new Error("❌ Failed to update document!", { cause: error });
  }
};

// Delete a document by ID
export const deleteDocument = async (
  docId: string,
  collectionName: DBCollectionsEnum
) => {
  const collection = database.collection(collectionName);
  try {
    const result = await collection.deleteOne({ _id: new ObjectId(docId) });
    console.log("✅ Document deleted successfully.");

    return result.deletedCount === 1;
  } catch (error) {
    throw new Error("❌ Failed to delete document!", {
      cause: error,
    });
  }
};

// Create new bulk documents
export const createBulkDocuments = async (
  documents: any[],
  collectionName: DBCollectionsEnum
) => {
  try {
    const collection = database.collection(collectionName);
    const results = await collection.insertMany(documents);

    return results;
  } catch (error) {
    throw new Error("❌ Error saving documents in bulk:", { cause: error });
  }
};

// Read multiple documents by query
export const readMultipleDocumentsByQuery = async (
  query: Record<string, any>,
  collectionName: DBCollectionsEnum,
  projection?: Record<string, any> // Optional: specify which fields to return
) => {
  try {
    const collection = database.collection(collectionName);
    const findOptions: { projection?: Record<string, any> } = {};
    if (projection) {
      findOptions.projection = projection;
    }
    const documents = await collection.find(query, findOptions).toArray();
    return documents;
  } catch (error) {
    throw new Error("❌ Failed to get multiple documents by query!", {
      cause: error,
    });
  }
};
