import { requireJobApplicationAccess } from "../middleware/companyAccess";
import END_POINTS from "../models/endpoints";
import JobsController from "../controllers/JobsController";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { resumeUploadMiddleware } from "../middleware/fileUploadMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const jobsRouter = Router();

// Public routes - no authentication needed for job listings
jobsRouter.get(END_POINTS.JOBS.GET_ALL_JOBS, JobsController.getAllActiveJobs);

jobsRouter.get(
  END_POINTS.JOBS.GET_JOBS_BY_COMPANY_SLUG(":companySlug"),
  JobsController.getJobsByCompanySlug
);

jobsRouter.get(
  END_POINTS.JOBS.GET_JOB_BY_ID(":jobId"),
  JobsController.getJobById
);

jobsRouter.get(
  END_POINTS.JOBS.GET_JOB_BY_SLUG(":jobSlug"),
  JobsController.getJobBySlug
);

// Public route for job applications
jobsRouter.post(
  END_POINTS.JOBS.APPLY_FOR_JOB(":jobId"),
  resumeUploadMiddleware,
  asyncHandler(JobsController.applyForJob)
);

jobsRouter.get(
  END_POINTS.JOBS.GET_JOBS_BY_COMPANY_ID(":companyId"),
  JobsController.getJobsByCompanyId
);

jobsRouter.post(
  END_POINTS.JOBS.CREATE_JOB,
  authenticateToken,
  JobsController.createJob
);

jobsRouter.put(
  END_POINTS.JOBS.UPDATE_JOB(":jobId"),
  authenticateToken,
  JobsController.updateJob
);

jobsRouter.patch(
  END_POINTS.JOBS.UPDATE_JOB_STATUS(":jobId"),
  authenticateToken,
  JobsController.updateJobStatus
);

jobsRouter.delete(
  END_POINTS.JOBS.DELETE_JOB(":jobId"),
  authenticateToken,
  JobsController.deleteJob
);

// Interview and application management routes - require authentication
jobsRouter.get(
  END_POINTS.JOBS.GET_ALL_DATA_FOR_INTERVIEW(":jobApplicationId"),
  JobsController.getAllDataForInterview
);

jobsRouter.post(
  END_POINTS.JOBS.START_INTERVIEW_FOR_JOB_APPLICATION(":jobApplicationId"),
  JobsController.interviewForJobApplication
);

jobsRouter.get(
  END_POINTS.JOBS.JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(
    ":jobApplicationId"
  ),
  authenticateToken,
  requireJobApplicationAccess(),
  JobsController.getJobApplicationById
);

jobsRouter.get(
  END_POINTS.JOBS.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_JOB_ID(":jobId"),
  authenticateToken,
  JobsController.getAllJobApplicationsByJobId
);

jobsRouter.patch(
  END_POINTS.JOBS.JOB_APPLICATIONS.UPDATE_JOB_APPLICATION_STATUS(
    ":jobApplicationId"
  ),
  authenticateToken,
  JobsController.updateJobApplicationStatus
);

export default jobsRouter;
