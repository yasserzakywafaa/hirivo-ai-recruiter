import { Storage, UploadResponse } from "@google-cloud/storage";

import CONFIG from "../../config";
import path from "path";

// Creates a client
const storage = new Storage({
  projectId: CONFIG.HOST_GOOGLE_CLOUD_PROJECT_ID,
  credentials: {
    client_email: CONFIG.HOST_GOOGLE_CLOUD_CLIENT_EMAIL,
    private_key: CONFIG.HOST_GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
});
const bucketName = CONFIG.HOST_GOOGLE_CLOUD_BUCKET_NAME || "";

export enum GCStorageDestinationType {
  PROFILE = "profile",
  COMPANY_LOGO = "companyLogo",
  RESUME = "resume",
  RECORDING = "recording",
  SCREENSHOT = "screenshot",
}

export interface UploadFileToGCSParams {
  localFilePath: string;
  id: string;
  filename: string;
  destinationType: GCStorageDestinationType;
}

/**
 * Uploads a file to Google Cloud Storage under a structured folder path
 */
const uploadFileToGCS = async ({
  localFilePath,
  id,
  destinationType,
  filename,
}: UploadFileToGCSParams): Promise<string> => {
  // Determine destination folder in GCS
  let destinationPath = "";
  switch (destinationType) {
    case GCStorageDestinationType.PROFILE:
      destinationPath = `users/${id}/${filename}`;
      break;
    case GCStorageDestinationType.COMPANY_LOGO:
      destinationPath = `companies/${id}/${filename}`;
      break;
    case GCStorageDestinationType.RESUME:
      destinationPath = `candidates/${id}/resumes/${filename}`;
      break;
    case GCStorageDestinationType.RECORDING:
      destinationPath = `interviews/${id}/recordings/${path.basename(
        localFilePath
      )}`;
      break;
    case GCStorageDestinationType.SCREENSHOT:
      destinationPath = `interviews/${id}/screenshots/${path.basename(
        localFilePath
      )}`;
      break;
    default:
      throw new Error("❌ Unsupported destination type", {
        cause: destinationType,
      });
  }

  // Upload the file to GCS
  const response: UploadResponse = await storage
    .bucket(bucketName)
    .upload(localFilePath, {
      destination: destinationPath,
      metadata: {
        cacheControl: "public, max-age=31536000",
      },
    });

  console.log(`✅ ${localFilePath} uploaded in GCS bucket ${bucketName}`);
  // Get the public URL and decode it to get clean URLs
  const encodedUrl = response[0].publicUrl();
  const decodedUrl = decodeURIComponent(encodedUrl);

  return decodedUrl;
};

/**
 * Deletes a file from Google Cloud Storage by its public URL
 */
const deleteFileFromGCS = async (fileUrl: string): Promise<void> => {
  try {
    // Extract the file path from the public URL
    // GCS public URLs have format: https://storage.googleapis.com/bucket-name/path/to/file
    // Handle URL encoding (e.g., %2F for /)
    const decodedUrl = decodeURIComponent(fileUrl);
    console.log(`🔍 Attempting to delete file - Original URL: ${fileUrl}`);

    const urlParts = decodedUrl.split(`/${bucketName}/`);

    if (urlParts.length < 2) {
      throw new Error(
        `❌ Invalid GCS file URL format. Expected format: https://storage.googleapis.com/${bucketName}/path/to/file`
      );
    }

    const filePath = urlParts[1];
    console.log(`🔍 Extracted file path: ${filePath}`);

    // Delete the file from GCS
    await storage.bucket(bucketName).file(filePath).delete();

    console.log(`🗑️  File ${filePath} deleted from GCS bucket ${bucketName}`);
  } catch (error: any) {
    // Don't throw error if file doesn't exist
    if (error.code === 404) {
      console.log(
        `ℹ️ File not found in GCS, may have been already deleted: ${fileUrl}`
      );
      return;
    }

    console.error(`❌ Error deleting file from GCS: ${fileUrl}`, error);
    throw new Error("Failed to delete file from GCS", { cause: error });
  }
};

/**
 * Extracts filename from a GCS public URL for a specific company and destination type
 */
const extractFilenameFromGCSUrl = (
  fileUrl: string,
  companyId: string,
  destinationType: GCStorageDestinationType = GCStorageDestinationType.COMPANY_LOGO
): string | null => {
  try {
    const urlParts = fileUrl.split(`/${bucketName}/`);
    if (urlParts.length < 2) {
      return null;
    }

    const filePath = urlParts[1];

    // Check if the file path matches the expected pattern for the destination type
    let expectedPrefix = "";
    switch (destinationType) {
      case GCStorageDestinationType.COMPANY_LOGO:
        expectedPrefix = `companies/${companyId}/`;
        break;
      case GCStorageDestinationType.PROFILE:
        expectedPrefix = `users/${companyId}/`;
        break;
      case GCStorageDestinationType.RESUME:
        expectedPrefix = `candidates/${companyId}/resumes/`;
        break;
      case GCStorageDestinationType.RECORDING:
        expectedPrefix = `candidates/${companyId}/recordings/`;
        break;
      case GCStorageDestinationType.SCREENSHOT:
        expectedPrefix = `candidates/${companyId}/screenshots/`;
        break;
      default:
        return null;
    }

    if (filePath.startsWith(expectedPrefix)) {
      return path.basename(filePath);
    }

    return null;
  } catch (error) {
    console.error("Error extracting filename from GCS URL:", error);
    return null;
  }
};

export { uploadFileToGCS, deleteFileFromGCS, extractFilenameFromGCSUrl };
