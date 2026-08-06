import APP_CONSTANTS from "../../application/shared/app_constants";
// import APP_CONSTANTS from "../../application/shared/app_constants";
import { ApiResponse } from "../../types/types";
import END_POINTS from "../../application/shared/endpoints";

export interface ScreenshotUploadResponse {
  success: boolean;
  screenshotUrl: string;
  message: string;
}

export interface ScreenshotUploadParams {
  interviewId: string;
  screenshotFile: File;
}

/**
 * Saves screenshot to local file system for testing purposes
 */
export const saveScreenshotToFileSystem = async ({
  interviewId,
  screenshotFile,
}: ScreenshotUploadParams): Promise<boolean> => {
  try {
    // Create a download link for the file
    const url = URL.createObjectURL(screenshotFile);
    const link = document.createElement("a");
    link.href = url;

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `screenshot-${interviewId}-${timestamp}.png`;
    link.download = filename;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the object URL
    URL.revokeObjectURL(url);

    // console.log(`✅ Screenshot saved locally: ${filename}`);
    return true;
  } catch (error) {
    console.error("❌ Failed to save screenshot locally:", error);
    return false;
  }
};

/**
 * Uploads a screenshot to the server
 * This function is designed to work silently in the background
 */
export const uploadScreenshot = async ({
  interviewId,
  screenshotFile,
}: ScreenshotUploadParams): Promise<ScreenshotUploadResponse | null> => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append("screenshot", screenshotFile);

    // Make the API request using fetch
    const url =
      END_POINTS.INTERVIEW.VIDEO_INTERVIEW.UPLOAD_SCREENSHOT(interviewId);
    // console.log("🔗 Uploading screenshot to:", url);

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ApiResponse<ScreenshotUploadResponse> = await response.json();
    return data.results;
  } catch (error) {
    // Silent error handling - don't throw, just log
    console.error("❌ Failed to upload screenshot:", error);
    return null;
  }
};

/**
 * Silent screenshot upload with automatic retry
 * This function is designed to be called automatically without user interaction
 */
export const silentScreenshotUpload = async ({
  interviewId,
  screenshotFile,
}: ScreenshotUploadParams): Promise<boolean> => {
  try {
    if (APP_CONSTANTS.IS_LOCAL) {
      // For testing: save locally first, then upload to server
      const localSaveResult = await saveScreenshotToFileSystem({
        interviewId,
        screenshotFile,
      });
      return localSaveResult;
    } else {
      // Upload to server (uncomment when ready for production)
      const serverUploadResult = await uploadScreenshot({
        interviewId,
        screenshotFile,
      });

      // Return true if either local save or server upload succeeded
      return serverUploadResult !== null;
    }
  } catch (error) {
    // Silent error handling
    console.error("❌ Silent screenshot upload failed:", error);
    return false;
  }
};
