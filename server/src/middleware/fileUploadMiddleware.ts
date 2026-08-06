import CONFIG from "../config";
import multer from "multer";

// Shared multer configuration for file uploads
const storage = multer.memoryStorage();
export const upload = multer({ storage: storage });

// Common file upload middleware for resume uploads
export const resumeUploadMiddleware = upload.fields([
  { name: `${CONFIG.REQUEST_FILE_NAME}`, maxCount: 1 },
]);
