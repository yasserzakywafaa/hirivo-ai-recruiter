import {
  Candidate,
  CreateJobApplicationInput,
  Job,
  JobApplication,
  JobApplicationStatus,
  JobStatus,
} from "../../models/types";
import {
  CandidateInfo,
  RelevancyCheckByJob,
} from "../interview/interviewService";
import {
  DBCollectionsEnum,
  getDocumentByQueryFromDb,
  getDocumentFromDb,
  saveToDb,
} from "../../models/mongoDb";
import {
  handleAddNewCandidate,
  handleCheckIfCandidateExists,
} from "../candidates/candidateService";

import { LocaleCodeEnum } from "../../models/types/locales";
import { ObjectId } from "mongodb";

// Return type for the job application service
export interface JobApplicationResult {
  candidate: Candidate;
  job: Job;
  jobApplication: JobApplication;
  jobApplicationId: string;
}

export interface ApplyJobParams {
  applicationData: CreateJobApplicationInput;
  candidateInfo: CandidateInfo;
  relevancy: RelevancyCheckByJob;
  locale?: LocaleCodeEnum;
  resumeFile: Express.Multer.File;
}

// Simplified function that only handles the new application flow
export const handleApplyForJob = async (
  params: ApplyJobParams
): Promise<JobApplicationResult> => {
  const { applicationData, candidateInfo, relevancy, locale, resumeFile } =
    params;
  let candidate: Candidate;
  const existingCandidate = await handleCheckIfCandidateExists(candidateInfo);

  if (existingCandidate && existingCandidate._id) {
    candidate = existingCandidate as unknown as Candidate;

    const existingApplication = await getDocumentByQueryFromDb(
      {
        jobId: applicationData.jobId,
        candidateId: candidate._id,
      },
      DBCollectionsEnum.jobs_applications
    );

    if (existingApplication) {
      throw new Error("❌ Candidate already applied for this job", {
        cause: existingApplication,
      });
    }
  } else {
    const newCandidateId = await handleAddNewCandidate(
      candidateInfo,
      resumeFile
    );
    candidate = (await getDocumentFromDb(
      newCandidateId,
      DBCollectionsEnum.candidates
    )) as unknown as Candidate;

    console.log("🔍 Added new candidate successfully", {
      newCandidateId,
      candidateName: `${candidate.firstName} ${candidate.lastName}`,
    });
  }
  const job = (await getDocumentFromDb(
    new ObjectId(applicationData.jobId),
    DBCollectionsEnum.jobs
  )) as unknown as Job;
  // prevent applying if job is paused
  if (job && job.status === JobStatus.PAUSED) {
    throw new Error("❌ Job is not receiving applications at the moment");
  }

  const now = new Date();
  const jobApplicationData: Omit<JobApplication, "_id"> = {
    jobId: applicationData.jobId,
    companyId: applicationData.companyId,
    candidateId: candidate._id as string,

    // Candidate Information
    firstName: applicationData.firstName,
    lastName: applicationData.lastName,
    email: applicationData.email,
    phone: applicationData.phone,
    location: applicationData.location,

    // Resume and Documents
    resumeUrl: applicationData.resumeUrl,
    resumeOriginalName: applicationData.resumeOriginalName,
    resumeParsedText: applicationData.resumeParsedText,

    // Application Details
    coverLetter: applicationData.coverLetter,
    linkedinUrl: applicationData.linkedinUrl,
    portfolioUrl: applicationData.portfolioUrl,
    expectedSalary: applicationData.expectedSalary,
    currency: applicationData.currency,
    availableStartDate: applicationData.availableStartDate,
    willingToRelocate: applicationData.willingToRelocate,
    status:
      relevancy.isRelevant === false
        ? JobApplicationStatus.NOT_MATCHED
        : JobApplicationStatus.PENDING_INTERVIEW,

    // Relevancy Check
    relevancy: {
      isRelevant: relevancy.isRelevant,
      reason: relevancy.reason,
      score: relevancy.score,
    },

    // Application Metadata
    applicationSource: applicationData.applicationSource || "website",
    locale: locale,

    // Timestamps
    appliedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  // Save the job application
  const jobApplicationId = await saveToDb(
    jobApplicationData,
    DBCollectionsEnum.jobs_applications
  );

  // Get the created job application
  const createdJobApplication = (await getDocumentFromDb(
    jobApplicationId,
    DBCollectionsEnum.jobs_applications
  )) as unknown as JobApplication;

  return {
    job,
    candidate,
    jobApplication: createdJobApplication,
    jobApplicationId: jobApplicationId.toString(),
  };
};

const applyJobService = {
  handleApplyForJob,
};

export default applyJobService;
