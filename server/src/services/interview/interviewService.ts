import {
  CandidateInput,
  JobApplicationDataForInterview,
} from "../../models/types";
import { Company, Job } from "../../models/types";
import {
  DBCollectionsEnum,
  getAggregatedDocumentsFromDb,
  getDocumentFromDb,
  saveToDb,
} from "../../models/mongoDb";
import {
  getDefaultTavusConversationConfig,
  getDynamicTavusConversationConfig,
  getDynamicTavusConversationConfigByJob,
} from "../tavusApi/tavusConversationConfig";

import CONFIG from "../../config";
import { CandidateEvaluation } from "../evaluation/evaluationService";
import { CreateConversationRequestPayload } from "../../models/types/tavus/callConfig";
import END_POINTS from "../../models/endpoints";
import { LocaleCodeEnum } from "../../models/types/locales";
import { ObjectId } from "mongodb";
import { SupportedLanguages } from "../../utils/languages";
import { TavusWebhookTranscriptEntry } from "../../models/types/tavus/webhook";
import axios from "axios";
import { extractTextFromFile } from "../../utils/fileParser";
import { generateCandidateRelevancyPrompt } from "../../utils/prompts/recruiterPrompts";
import { getOpenAIChatCompletion } from "../openai/openaiService";
import { updateDocument } from "../../models/mongoDb/crudOperations";

export interface CustomTavusConfig {
  faceName?: string;
  palName?: string;
  faceId?: string;
  palId: string;
  useDynamicConfig: boolean;
}

export interface SessionInterview {
  _id: ObjectId;
  date: Date;
  interviewId: string | undefined;
  jobId: string | undefined;
  candidateId: string | undefined;
  jobApplicationId: string | undefined;
  companyId: string | undefined;
  transcriptId: ObjectId | undefined;
  analysisId: ObjectId | undefined;
  evaluationId: string | undefined;
  jobDetails: JobDetails;
  candidateInfo: CandidateInfo;
  candidateRelevancy: CandidateRelevancy;
  videoInterview: VideoInterview;
  customTavusConfig?: CustomTavusConfig;
  locale: LocaleCodeEnum;
}

export interface SessionInterviewWithDetails extends SessionInterview {
  transcript: TavusWebhookTranscriptEntry[];
  evaluation: CandidateEvaluation;
}

export interface JobDetails {
  jobTitle: string;
  jobDescription: string;
  interviewLanguage?: SupportedLanguages;
}

export type CandidateInfo = CandidateInput & {
  candidateRelevancy?: RelevancyCheck;
};

export interface CandidateRelevancy {
  isRelevant: boolean | undefined;
  relevancyReason: string;
  relevantCandidate: RelevancyCheck;
}

export interface RelevantCandidate {
  noticePeriod: string;
  expectedSalary: string;
  timeZone: string;
  workMode: string;
}

export interface RelevancyCheck {
  isRelevant: boolean;
  reason: string;
  score: number;
}

export interface RelevancyCheckByJob {
  isRelevant: boolean;
  reason: string;
  resumeText?: string;
  score: number;
}

export interface VideoInterviewConversation {
  status: string;
  conversationId: string;
  conversationUrl: string;
  palId?: string;
  createdAt: string;
  updatedAt?: string;
  faceId?: string;
  callbackUrl: string;
  conversationName: string;
  conversationalContext?: string;
  recordingUrl?: string;
  transcriptUrl?: string;
  durationSeconds?: number;
  durationMinutes?: number;
  startTime?: Date;
  endTime?: Date;
  isCompleted?: boolean;
}

export interface VideoInterview {
  isStarted: boolean;
  isCompleted: boolean;
  conversation: VideoInterviewConversation;
  transcriptId?: string;
  analysisId?: string;
  evaluationId?: string;
  screenshotsUrls?: string[];
}

export const handleStartRecruiterSession = async (
  session: SessionInterview
): Promise<ObjectId> => {
  try {
    const interviewId = await saveToDb(session);

    return interviewId;
  } catch (error) {
    throw error;
  }
};

export const handleUpdateRecruiterSession = async (
  interviewId: string,
  session: Partial<SessionInterview>
) => {
  try {
    const sessionFromDb = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    const updatedSession = await updateDocument(
      interviewId,
      {
        ...session,
        // Only touch candidateInfo when the update carries it.
        ...(session.candidateInfo
          ? {
              candidateInfo: {
                ...session.candidateInfo,
                resumeParsedText: sessionFromDb?.candidateInfo?.resumeParsedText,
              },
            }
          : {}),
      },
      DBCollectionsEnum.interviews
    );

    return updatedSession;
  } catch (error) {
    throw error;
  }
};

export const handleCandidateRelevancyCheck = async (
  uploadedFileObject: Express.Multer.File,
  session: SessionInterview
): Promise<RelevancyCheck> => {
  try {
    // Access properties from the Multer file object
    const resumeBuffer = uploadedFileObject.buffer;
    const resumeMimeType = uploadedFileObject.mimetype;
    try {
      console.log(
        `🛠️  Processing file: ${uploadedFileObject.originalname}, type: ${resumeMimeType}, size: ${uploadedFileObject.size}`
      );

      const resumeText = await extractTextFromFile(
        resumeBuffer,
        resumeMimeType
      );
      console.log("📄 Extracted Resume Text");

      if (!resumeText.trim()) {
        console.warn("⚠️ Resume text is empty after parsing.");
        return {
          isRelevant: false,
          reason: "Resume content is empty or could not be extracted.",
          score: 0,
        };
      }

      // --- OpenAI Relevancy Check ---
      const prompt = generateCandidateRelevancyPrompt({
        jobTitle: session.jobDetails.jobTitle,
        jobDescription: session.jobDetails.jobDescription,
        resumeText,
      });
      const relevancyResult: RelevancyCheck =
        await getOpenAIChatCompletion<RelevancyCheck>({
          prompt,
        });

      if (session.interviewId) {
        // Only the parsed candidate fields: this route is public, so the rest
        // of the session (ownership, transcript/evaluation links) is never
        // taken from the request.
        const dataToSave: Partial<SessionInterview> = {
          candidateInfo: {
            ...session.candidateInfo,
            firstName: session.candidateInfo.firstName,
            lastName: session.candidateInfo.lastName,
            resumeParsedText: resumeText,
            resumeOriginalName: uploadedFileObject.originalname,
          },
          candidateRelevancy: {
            ...session.candidateRelevancy,
            isRelevant: relevancyResult.isRelevant,
            relevancyReason: relevancyResult.reason,
            relevantCandidate: relevancyResult,
          },
        };

        await updateDocument(
          session.interviewId,
          dataToSave,
          DBCollectionsEnum.interviews
        );

        console.log(
          "✅ Updated main interview document with new 'candidateInfo' and 'candidateRelevancy':>>>"
        );
      }

      return relevancyResult;
    } catch (error) {
      console.error("❌ Error during resume processing or OpenAI call:", error);
      throw error;
    }
  } catch (error) {
    throw error;
  }
};

export const handleCandidateRelevancyCheckByJob = async (
  uploadedFileObject: Express.Multer.File,
  jobId: string
): Promise<RelevancyCheckByJob> => {
  try {
    // Access properties from the Multer file object
    const resumeBuffer = uploadedFileObject.buffer;
    const resumeMimeType = uploadedFileObject.mimetype;
    try {
      console.log(
        `🛠️  Processing file: ${uploadedFileObject.originalname}, type: ${resumeMimeType}, size: ${uploadedFileObject.size}`
      );

      const resumeText = await extractTextFromFile(
        resumeBuffer,
        resumeMimeType
      );
      console.log("📄 Extracted Resume Text");

      if (!resumeText.trim()) {
        console.warn("⚠️ Resume text is empty after parsing.");
        return {
          isRelevant: false,
          reason: "Resume content is empty or could not be extracted.",
          score: 0,
        };
      }

      const job = await getDocumentFromDb(
        new ObjectId(jobId),
        DBCollectionsEnum.jobs
      );
      if (!job) {
        throw new Error("Job not found");
      }

      // --- OpenAI Relevancy Check ---
      const prompt = generateCandidateRelevancyPrompt({
        jobTitle: job.jobParams.title,
        jobDescription: job.jobParams.description,
        resumeText,
      });
      const relevancyResult = await getOpenAIChatCompletion<RelevancyCheck>({
        prompt,
      });

      console.log("🔍 relevancyResult", relevancyResult);

      return {
        isRelevant: relevancyResult.isRelevant,
        reason: relevancyResult.reason,
        score: relevancyResult.score,
        resumeText,
      };
    } catch (error) {
      console.error("❌ Error during resume processing or OpenAI call:", error);
      throw error;
    }
  } catch (error) {
    throw error;
  }
};

export const handleStartVideoInterview = async (
  sessionData: SessionInterview
): Promise<VideoInterviewConversation> => {
  let PAYLOAD: CreateConversationRequestPayload;

  if (sessionData.customTavusConfig?.useDynamicConfig) {
    console.log("🚀 Using dynamic Tavus conversation config.");
    PAYLOAD = await getDynamicTavusConversationConfig(sessionData);
  } else {
    console.log("ℹ️ Using static Tavus conversation config.");
    PAYLOAD = getDefaultTavusConversationConfig(sessionData);
  }

  try {
    const response = await axios.post(
      END_POINTS.INTERVIEW.TAVUS_API.CREATE_CONVERSATION,
      PAYLOAD,
      {
        headers: {
          "x-api-key": `${CONFIG.TAVUS_API_KEY}`,
        },
      }
    );

    const startConversationResponse: VideoInterviewConversation = {
      conversationId: response.data.conversation_id,
      conversationName: response.data.conversation_name,
      conversationUrl: response.data.conversation_url,
      status: response.data.status,
      callbackUrl: response.data.callback_url,
      createdAt: response.data.created_at,
    };

    return startConversationResponse;
  } catch (error: any) {
    console.error(`❌ Error starting video interview:`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const handleEndVideoInterview = async (
  conversationId: string
): Promise<boolean> => {
  console.log(`🛠️ Ending video interview...`);

  try {
    await axios.post(
      END_POINTS.INTERVIEW.TAVUS_API.END_CONVERSATION(conversationId),
      undefined,
      {
        headers: {
          "x-api-key": `${CONFIG.TAVUS_API_KEY}`,
        },
      }
    );

    console.log(`✅📞 Video interview ended successfully.`);

    return true;
  } catch (error: any) {
    console.error(`❌ Error ending video interview:`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const handleStartVideoInterviewByJob = async (
  job: Job,
  company: Company,
  interviewLanguage: SupportedLanguages,
  candidateInfo: CandidateInfo,
  customTavusConfig: CustomTavusConfig | undefined,
  interviewId: string
): Promise<VideoInterviewConversation | Error> => {
  const PAYLOAD: CreateConversationRequestPayload =
    await getDynamicTavusConversationConfigByJob({
      job,
      company,
      interviewLanguage,
      candidateInfo,
      customTavusConfig,
    });

  try {
    const response = await axios.post(
      END_POINTS.INTERVIEW.TAVUS_API.CREATE_CONVERSATION,
      PAYLOAD,
      {
        headers: {
          "x-api-key": `${CONFIG.TAVUS_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
        maxRedirects: 3,
      }
    );

    const startConversationResponse: VideoInterviewConversation = {
      conversationId: response.data.conversation_id,
      conversationName: response.data.conversation_name,
      conversationUrl: response.data.conversation_url,
      status: response.data.status,
      callbackUrl: response.data.callback_url,
      createdAt: response.data.created_at,
    };

    console.log(
      `✅ Video interview started successfully for job: ${job.jobParams.title}`
    );

    return startConversationResponse;
  } catch (error: any) {
    console.error(`❌ Error starting video interview by job:`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
      code: error.code,
      jobTitle: job.jobParams.title,
    });

    return new Error(
      `❌ Failed to start video interview by job ${error.message}`
    );
  }
};

export const handleGetAllDataForInterview = async (
  jobApplicationId: string
): Promise<JobApplicationDataForInterview> => {
  // MongoDB Aggregation Pipeline to join all related collections in one query
  const pipeline = [
    // Start with the job application
    {
      $match: {
        _id: new ObjectId(jobApplicationId),
      },
    },
    // Convert jobId to ObjectId for lookup
    {
      $addFields: {
        jobObjectId: { $toObjectId: "$jobId" },
        companyObjectId: { $toObjectId: "$companyId" },
      },
    },
    // Join with jobs collection using ObjectId lookup
    {
      $lookup: {
        from: DBCollectionsEnum.jobs,
        localField: "jobObjectId",
        foreignField: "_id",
        as: "job",
        pipeline: [
          {
            $addFields: {
              _id: { $toString: "$_id" },
            },
          },
        ],
      },
    },
    // Join with companies collection using string id lookup
    {
      $lookup: {
        from: DBCollectionsEnum.companies,
        localField: "companyObjectId",
        foreignField: "_id",
        as: "company",
        pipeline: [
          {
            $addFields: {
              _id: { $toString: "$_id" },
            },
          },
        ],
      },
    },
    // Join with candidates collection using string ID lookup
    {
      $lookup: {
        from: DBCollectionsEnum.candidates,
        localField: "candidateId",
        foreignField: "_id",
        as: "candidate",
        pipeline: [
          {
            $addFields: {
              _id: { $toString: "$_id" },
            },
          },
        ],
      },
    },
    // Unwind arrays to get single documents (permissive to debug)
    {
      $unwind: {
        path: "$job",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $unwind: {
        path: "$company",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $unwind: {
        path: "$candidate",
        preserveNullAndEmptyArrays: true,
      },
    },
    // Project the final result structure (inclusion only)
    {
      $project: {
        job: 1,
        company: 1,
        candidate: 1,
        jobApplication: {
          _id: { $toString: "$_id" },
          jobId: "$jobId",
          companyId: "$companyId",
          candidateId: "$candidateId",
          firstName: "$firstName",
          lastName: "$lastName",
          email: "$email",
          phone: "$phone",
          location: "$location",
          resumeUrl: "$resumeUrl",
          resumeOriginalName: "$resumeOriginalName",
          resumeParsedText: "$resumeParsedText",
          coverLetter: "$coverLetter",
          linkedinUrl: "$linkedinUrl",
          portfolioUrl: "$portfolioUrl",
          expectedSalary: "$expectedSalary",
          availableStartDate: "$availableStartDate",
          willingToRelocate: "$willingToRelocate",
          status: "$status",
          applicationSource: "$applicationSource",
          locale: "$locale",
          appliedAt: "$appliedAt",
          createdAt: "$createdAt",
          updatedAt: "$updatedAt",
        },
      },
    },
  ];

  try {
    const results =
      await getAggregatedDocumentsFromDb<JobApplicationDataForInterview>(
        pipeline,
        DBCollectionsEnum.jobs_applications
      );
    const interviewData = results[0];

    if (!results || results.length === 0) {
      const simpleJobApp = await getDocumentFromDb(
        new ObjectId(jobApplicationId),
        DBCollectionsEnum.jobs_applications
      );

      if (simpleJobApp) {
        const jobTestPipeline1 = [
          { $match: { _id: new ObjectId(simpleJobApp.jobId) } },
          { $limit: 1 },
        ];
        await getAggregatedDocumentsFromDb(
          jobTestPipeline1,
          DBCollectionsEnum.jobs
        );

        const jobTestPipeline2 = [
          { $match: { _id: simpleJobApp.jobId } },
          { $limit: 1 },
        ];
        await getAggregatedDocumentsFromDb(
          jobTestPipeline2,
          DBCollectionsEnum.jobs
        );

        const companyTestPipeline = [
          { $match: { slug: simpleJobApp.companyId } },
          { $limit: 1 },
        ];
        await getAggregatedDocumentsFromDb(
          companyTestPipeline,
          DBCollectionsEnum.companies
        );
      } else {
        console.log("❌ Job application NOT found with ID:", jobApplicationId);
      }

      throw new Error("❌ Job application or related data not found");
    }

    if (!interviewData.job) {
      console.log("❌ Job data missing - likely lookup failed");
      throw new Error(
        "Job not found - check if job exists with the specified slug"
      );
    }
    if (!interviewData.company) {
      console.log("❌ Company data missing - likely lookup failed");
      throw new Error(
        "Company not found - check if company exists with the specified slug"
      );
    }
    if (!interviewData.candidate) {
      console.log("❌ Candidate data missing - likely lookup failed");
      throw new Error(
        "Candidate not found - check if candidate exists with the specified ID"
      );
    }

    console.log(
      "✅ Successfully retrieved job application data using aggregation pipeline"
    );
    return interviewData;
  } catch (error) {
    console.error("❌ Failed to get job application data:", error);
    throw new Error(
      `Failed to retrieve job application data: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};
