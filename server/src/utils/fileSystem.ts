import fs, { NoParamCallback } from "fs";

import CONFIG from "../config";
import path from "path";

export const createDirectory = (
  filePath: string,
  callback: NoParamCallback
) => {
  if (!fs.existsSync(filePath)) {
    fs.mkdir(filePath, (error) => {
      if (error) callback(error);
      else {
        callback(null);
        console.log(`🗂  Directory Created :> '${filePath}'`);
      }
    });
  } else {
    callback(null);
  }
};

export const deleteDirectory = (filePath: string, callback: NoParamCallback) =>
  fs.rm(filePath, { recursive: true }, callback);

export const saveFile = (
  filePath: string,
  fileData: string | NodeJS.ArrayBufferView,
  callback: NoParamCallback
) => fs.writeFile(filePath, fileData, { flag: "w" }, callback);

export const deleteFile = (filePath: string, callback: NoParamCallback) =>
  fs.unlink(filePath, callback);

export const getAbsolutePath = (relativePath: string) =>
  path.resolve(`${relativePath}`);

export const readFile = async (relativePath: string) => {
  return await new Promise<string>((resolve, reject) => {
    fs.readFile(relativePath, "utf8", (error, data) => resolve(data));
  }).then((data: string) => data);
};

export interface TempFileResult {
  tempFilePath: string;
  cleanup: () => void;
}

/**
 * Creates a temporary file from a multer file buffer
 * @param file - The multer file object containing the buffer
 * @param prefix - Optional prefix for the filename (default: "temp")
 * @returns Object containing the temp file path and cleanup function
 */
export const createTempFileFromBuffer = (
  file: Express.Multer.File,
  prefix: string = "temp"
): TempFileResult => {
  // Generate unique filename
  const timestamp = Date.now();
  const fileExtension = path.extname(file.originalname);
  const filename = `${prefix}-${file.originalname.replace(
    fileExtension,
    ""
  )}-${timestamp}${fileExtension}`;

  // Create temp file path
  const tempFilePath = path.join(
    CONFIG.SERVER_UPLOADED_FILES_ABSOLUTE_PATH,
    filename
  );

  // Ensure directory exists
  const dir = path.dirname(tempFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write file to temp location
  fs.writeFileSync(tempFilePath, file.buffer);

  // Return path and cleanup function
  return {
    tempFilePath,
    cleanup: () => {
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      } catch (error) {
        console.error(`⚠️ Failed to cleanup temp file: ${tempFilePath}`, error);
      }
    },
  };
};
