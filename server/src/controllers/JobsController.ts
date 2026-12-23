import { LanguageFilters, Company, Job, JobStatus } from "../models/types";
import {
  CandidateInfo,
  SessionInterview,
  VideoInterviewConversation,
  handleCandidateRelevancyCheckByJob,
  handleStartVideoInterviewByJob,
  handleUpdateRecruiterSession,
} from "../services/interview/interviewService";
import { DBCollectionsEnum, getDocumentFromDb } from "../models/mongoDb";
import {
  JobApplicationResult,
  handleApplyForJob,
} from "../services/jobs/applyJobService";
import { NextFunction, Request, Response } from "express";
import {
  handleCreateJob,
  handleDeleteJob,
  handleUpdateJob,
} from "../services/jobs/createJobService";
import {
  handleDeleteJobApplication,
  handleGetAllJobApplicationsByJobId,
  handleGetJobApplicationById,
  handleUpdateJobApplicationStatus,
} from "../services/jobs/jobApplicationsService";
import {
  handleGetAllActiveJobs,
  handleGetJobById,
  handleGetJobBySlug,
  handleGetJobsByCompanyId,
  handleGetJobsByCompanySlug,
} from "../services/jobs/fetchJobsService";

import CONFIG from "../config";
import { CreateJobApplicationInput } from "../models/types";
import { ObjectId } from "mongodb";
import { SupportedLanguages } from "../utils/languages";
import { deleteDocument } from "../models/mongoDb/crudOperations";
import { handleGetAllDataForInterview } from "../services/interview/interviewService";
import { handleGetCandidateById } from "../services/candidates/candidateService";
import { handleGetCompanyById } from "../services/companies";
import { handleUpdateJobStatus } from "../services/jobs/createJobService";

export const getJobsByCompanyId = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const companyId = request.params.companyId as string;
  const hasActiveFilters: boolean = request.query.hasActiveFilters === "true";
  const filters: LanguageFilters = JSON.parse(
    (request.query.filters as string) || "{}"
  );
  const pageNumber = parseInt(request.query.pageNumber as string) || 1;
  const pageSize = parseInt(request.query.pageSize as string) || 20;

  try {
    const jobs = await handleGetJobsByCompanyId(
      companyId,
      hasActiveFilters,
      filters,
      pageNumber,
      pageSize
    );

    response.status(200).send(jobs);
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to get Jobs by Company ID!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const getAllActiveJobs = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const jobs = await handleGetAllActiveJobs();

    response.status(200).send({
      message: `✅ Active jobs fetched successfully!`,
      results: jobs,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to get all active jobs!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const getJobsByCompanySlug = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const companySlug = request.params.companySlug as string;

  try {
    const jobs = await handleGetJobsByCompanySlug(companySlug);

    response.status(200).send({
      message: `✅ Jobs fetched successfully!`,
      results: jobs,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to get Jobs by Company Slug!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const createJob = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { job, userId, companyId } = request.body;

  try {
    const createdJobId = await handleCreateJob(job, userId, companyId);

    console.log("✅ Job created successfully!", {
      createdJobId,
      jobName: job.jobParams.title,
      userId,
      companyId,
    });

    response.status(200).send({
      message: `✅ Job created successfully!`,
      results: createdJobId,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to create Job!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const getJobById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobId } = request.params;

  try {
    const job = await handleGetJobById(jobId);

    response.status(200).send({
      message: `✅ Job fetched successfully!`,
      results: job,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to get Job!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const getJobBySlug = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobSlug } = request.params;

  try {
    const job = await handleGetJobBySlug(jobSlug);

    response.status(200).send({
      message: `✅ Job fetched successfully!`,
      results: job,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to get Job!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const updateJob = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobId } = request.params;
  const { job } = request.body;

  try {
    const updatedJob = await handleUpdateJob(jobId, job);

    response.status(200).send({
      message: `✅ Job updated successfully!`,
      results: updatedJob,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to update Job!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const updateJobStatus = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobId } = request.params;
  const status = request.body.status as JobStatus;

  try {
    const updatedJob = await handleUpdateJobStatus(jobId, status);

    response.status(200).send({
      message: `✅ Job status updated successfully!`,
      results: updatedJob,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to update Job status!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const deleteJob = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobId } = request.params;

  try {
    await handleDeleteJob(jobId);

    response.status(200).send({
      message: `✅ Job deleted successfully!`,
    });
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to delete Job!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

export const applyForJob = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  // Following the same pattern as candidateRelevancyCheck in InterviewController
  const filesArray = request.files?.[CONFIG.REQUEST_FILE_NAME as string] as
    | Express.Multer.File[]
    | undefined;

  if (!filesArray) {
    response.status(400).json({ message: "❌ No Resume files uploaded" });
    return;
  }
  const {
    jobId,
    firstName,
    lastName,
    email,
    phone,
    location,
    coverLetter,
    linkedinUrl,
    portfolioUrl,
    expectedSalary,
    currency,
    availableStartDate,
    willingToRelocate,
  } = request.body;

  const job = (await getDocumentFromDb(
    new ObjectId(request.body.jobId),
    DBCollectionsEnum.jobs
  )) as unknown as Job;
  if (!job) {
    response.status(404).json({ message: "❌ Job not found" });
    return;
  }
  const jobCompanyId = String(job.companyId ?? "");
  // Prevent applying if job is paused
  if (job && job.status === JobStatus.PAUSED) {
    console.log("❌ Job is not receiving applications at the moment", {
      jobId: job._id?.toString() || "",
      jobStatus: job.status,
      jobName: job.jobParams.title,
      firstName,
      lastName,
      email,
      linkedinUrl,
    });
    response.status(400).json({
      success: false,
      message: "❌ Job is not receiving applications at the moment",
      results: {
        jobId: job._id?.toString() || "",
        jobStatus: job.status,
        jobName: job.jobParams.title,
        firstName,
        lastName,
        email,
        linkedinUrl,
      },
    });
    return;
  }

  try {
    let resumeUrl: string | undefined;
    let resumeOriginalName: string | undefined;
    let resumeParsedText: string | undefined;

    const actualUploadedFileObject = filesArray[0];
    resumeOriginalName = actualUploadedFileObject.originalname;
    resumeUrl = `placeholder_url_for_${actualUploadedFileObject.originalname}`;

    const relevancyResult = await handleCandidateRelevancyCheckByJob(
      actualUploadedFileObject,
      jobId
    );
    resumeParsedText = relevancyResult.resumeText;

    const applicationData: CreateJobApplicationInput = {
      jobId,
      // From the job, never the request body: it decides which company can
      // read this applicant.
      companyId: jobCompanyId,
      firstName,
      lastName,
      email,
      phone: phone || "",
      location: location || "",
      coverLetter: coverLetter || "",
      linkedinUrl: linkedinUrl || undefined,
      portfolioUrl: portfolioUrl || undefined,
      expectedSalary: expectedSalary || "",
      currency: currency || "USD",
      availableStartDate: availableStartDate || "",
      willingToRelocate: willingToRelocate === "true",
      resumeUrl,
      resumeOriginalName,
      resumeParsedText,
      applicationSource: "website",
    };

    // Create candidate info for the existing logic
    const candidateInfo: CandidateInfo = {
      firstName,
      lastName,
      email,
      phone: phone || "",
      resumeParsedText: resumeParsedText || "",
      resumeUrl,
      resumeOriginalName,
      companyId: jobCompanyId,
      candidateRelevancy: {
        isRelevant: relevancyResult.isRelevant,
        reason: relevancyResult.reason,
        score: relevancyResult.score,
      },
    };

    // Apply for the job with the full application data
    const {
      job,
      candidate,
      jobApplication,
      jobApplicationId,
    }: JobApplicationResult = await handleApplyForJob({
      applicationData,
      candidateInfo,
      relevancy: relevancyResult,
      locale: undefined,
      resumeFile: actualUploadedFileObject,
    });

    response.status(200).json({
      success: true,
      results: {
        jobId: job._id?.toString() || "",
        jobApplicationId: jobApplicationId,
        jobApplication: jobApplication,
        candidateId: candidate._id?.toString() || "",
        isRelevant: relevancyResult.isRelevant,
        score: relevancyResult.score,
        jobStatus: job.status,
      },
    });
  } catch (error: any) {
    console.error("❌ Failed to submit job application:", {
      errorMessage: error.message,
      errorName: error.name,
    });
    next({
      message: error.message,
      name: error.name,
    });
  }
};

export const getAllDataForInterview = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const { jobApplicationId } = request.params;

    const data = await handleGetAllDataForInterview(jobApplicationId);

    response.status(200).json({
      success: true,
      message: `✅ Interview data retrieved successfully!`,
      results: data,
    });
  } catch (error: any) {
    console.error("❌ Failed to get interview data:", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({
      success: false,
      message: "Failed to get interview data",
      error: error.message || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const interviewForJobApplication = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { locale, interviewId, customTavusConfig } = request.body;
  const jobApplicationId = String(
    request.params.jobApplicationId ?? request.body?.jobApplicationId ?? ""
  );

  // Public route: only a draft created by saveSessionData for this very
  // application, not started yet. Job, candidate and company come from that
  // draft (set on the server), never from the request body.
  let draft: SessionInterview | null = null;
  try {
    draft =
      typeof interviewId === "string" && ObjectId.isValid(interviewId)
        ? ((await getDocumentFromDb(
            new ObjectId(interviewId),
            DBCollectionsEnum.interviews
          )) as unknown as SessionInterview | null)
        : null;
  } catch (error) {
    return next(error);
  }
  if (
    !draft ||
    !jobApplicationId ||
    String(draft.jobApplicationId ?? "") !== jobApplicationId ||
    draft.videoInterview?.isStarted
  ) {
    return response.status(404).json({ message: `❌ Interview not found!` });
  }
  const jobId = String(draft.jobId ?? "");
  const candidateId = String(draft.candidateId ?? "");

  console.log("🔥 interviewForJobApplication 🔥", {
    locale,
    jobId,
    candidateId,
    interviewId,
    jobApplicationId,
    customTavusConfig,
  });

  const job = await handleGetJobById(jobId);
  if (!job) {
    return response.status(404).json({
      message: `❌ Job not found!`,
    });
  }

  const company = (await handleGetCompanyById(
    job.companyId
  )) as unknown as Company;
  const candidateInfo = await handleGetCandidateById(candidateId);

  if (!candidateInfo) {
    return response.status(404).json({
      message: `❌ Candidate not found!`,
    });
  }

  try {
    // Use job's interview language instead of current locale
    const interviewLanguage =
      job.jobParams.interviewProcess.interviewLanguage || SupportedLanguages.en;
    const interviewConversation: VideoInterviewConversation | Error =
      await handleStartVideoInterviewByJob(
        job,
        company,
        interviewLanguage as SupportedLanguages,
        candidateInfo as unknown as CandidateInfo,
        customTavusConfig,
        interviewId
      );

    // Check if interview failed to start
    if (interviewConversation instanceof Error) {
      return response.status(500).json({ message: interviewConversation });
    }

    const sessionFromDb = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    await handleUpdateRecruiterSession(interviewId, {
      ...sessionFromDb,
      interviewId,
      jobId: job._id?.toString(),
      jobApplicationId: jobApplicationId,
      candidateId: candidateInfo._id?.toString(),
      companyId: job.companyId?.toString(),
      videoInterview: {
        isStarted: true,
        isCompleted: false,
        conversation: interviewConversation as VideoInterviewConversation,
      },
    });

    response.status(200).json({
      message: `✅ Interview started successfully!`,
      results: interviewConversation as VideoInterviewConversation,
    });
  } catch (error: any) {
    console.error("❌ Failed to update interview session:", {
      errorMessage: error.message,
      errorName: error.name,
    });

    // Delete the interview session as the interview failed to start
    await deleteDocument(interviewId, DBCollectionsEnum.interviews);

    next({
      message: `❌ Failed to update interview session:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const getJobApplicationById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobApplicationId } = request.params;
  const jobApplication = await handleGetJobApplicationById(jobApplicationId);

  response.status(200).json({
    message: `✅ Job application fetched successfully!`,
    results: jobApplication,
  });
};

export const getAllJobApplicationsByJobId = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobId } = request.params;
  const pageNumber = parseInt(request.query.pageNumber as string) || 1;
  const pageSize = parseInt(request.query.pageSize as string) || 20;

  // Extract filter parameters
  const status = request.query.status as string;
  const sortBy = request.query.sortBy as string;
  const sortOrder = request.query.sortOrder as string;

  const jobApplications = await handleGetAllJobApplicationsByJobId(
    jobId,
    pageNumber,
    pageSize,
    {
      status,
      sortBy,
      sortOrder,
    }
  );

  response.status(200).json({
    success: true,
    message: `✅ Job applications fetched successfully!`,
    results: jobApplications.results,
    paging: jobApplications.paging,
  });
};

export const deleteJobApplication = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { jobApplicationId } = request.params;

  await handleDeleteJobApplication(jobApplicationId);

  response.status(200).json({
    success: true,
    message: `✅ Job application deleted successfully!`,
  });
};

export const updateJobApplicationStatus = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Updating job application status.`);

  try {
    const { jobApplicationId } = request.params;
    const { status } = request.body;

    if (!jobApplicationId) {
      response.status(400).json({
        success: false,
        message: "Job application ID is required",
      });
      return;
    }

    if (!status) {
      response.status(400).json({
        success: false,
        message: "Status is required",
      });
      return;
    }

    const updatedJobApplication = await handleUpdateJobApplicationStatus(
      jobApplicationId,
      status
    );

    response.status(200).json({
      success: true,
      message: "✅ Job application status updated successfully",
      results: updatedJobApplication,
    });
  } catch (error: any) {
    next({
      message: error.message,
      name: error.name,
    });
  }
};

export const JobsController = {
  getAllActiveJobs,
  getJobsByCompanyId,
  getJobsByCompanySlug,
  createJob,
  getJobById,
  getJobBySlug,
  updateJob,
  updateJobStatus,
  deleteJob,
  applyForJob,
  getAllDataForInterview,
  interviewForJobApplication,
  getJobApplicationById,
  getAllJobApplicationsByJobId,
  deleteJobApplication,
  updateJobApplicationStatus,
};

export default JobsController;
