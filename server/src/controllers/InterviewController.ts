import { handleGetCandidateById } from "../services/candidates/candidateService";
import {
  DBCollectionsEnum,
  getDocumentByFieldFromDb,
  getDocumentFromDb,
} from "../models/mongoDb";
import {
  GCStorageDestinationType,
  uploadFileToGCS,
} from "../services/googleCloudStorage";
// import { GCStorageDestinationType, uploadFileToGCS } from "../services/googleCloudStorage";
import { NextFunction, Request, Response } from "express";
import {
  SessionInterview,
  handleCandidateRelevancyCheck,
  handleEndVideoInterview,
  handleStartRecruiterSession,
  handleStartVideoInterview,
  handleUpdateRecruiterSession,
} from "../services/interview/interviewService";
import {
  deleteDocument,
  updateDocument,
} from "../models/mongoDb/crudOperations";
import {
  fetchAllInterviewsFromDb,
  fetchAllPublicInterviewsFromDb,
  fetchInterviewWithDetailsById,
  fetchInterviewsByCompanyId,
} from "../services/interview/fetchInterviewService";
import {
  fetchCandidateEvaluationById,
  fetchConversationTranscriptById,
  fetchInterviewById,
  fetchTavusAllConversations,
  fetchTavusConversationById,
} from "../services/tavusApi/tavusApiService";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import { TavusWebhookPayload } from "../models/types/tavus/webhook";
import { createTempFileFromBuffer } from "../utils/fileSystem";
import { handleGetCallDuration } from "../services/interview/callDurationService";
import { handleTavusConversationWebhook } from "../services/tavusApi/tavusConversationWebhook";
import { processInterviewBillingWithRetry } from "../services/interview/billingService";

export const saveSessionData = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  // Form fields only: ownership and transcript/evaluation links are
  // server-owned (they decide who may read the results).
  const sessionData = pickSessionUpdate(request.body?.sessionData) as unknown as SessionInterview;

  try {
    // A job interview is linked to its application on the server: the job,
    // company and candidate come from the stored application and job, so the
    // draft is private to that company from the start (never a public demo).
    const rawApplicationId = request.body?.sessionData?.jobApplicationId;
    if (rawApplicationId) {
      const jobApplicationId = String(rawApplicationId);
      const application = ObjectId.isValid(jobApplicationId)
        ? ((await getDocumentFromDb(
            new ObjectId(jobApplicationId),
            DBCollectionsEnum.jobs_applications
          )) as Record<string, unknown> | null)
        : null;
      const jobId = application?.jobId ? String(application.jobId) : "";
      const job = ObjectId.isValid(jobId)
        ? ((await getDocumentFromDb(new ObjectId(jobId), DBCollectionsEnum.jobs)) as Record<string, unknown> | null)
        : null;
      if (!application || !job) {
        response.status(404).json({ error: "❌ Job application not found." });
        return;
      }
      Object.assign(sessionData, {
        jobApplicationId,
        jobId,
        companyId: String(job.companyId ?? ""),
        candidateId: String(application.candidateId ?? ""),
      });
      const candidateId = String(application.candidateId ?? "");
      const candidate = ObjectId.isValid(candidateId)
        ? await handleGetCandidateById(candidateId)
        : null;
      if (candidate) {
        sessionData.candidateInfo = {
          ...sessionData.candidateInfo,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          resumeParsedText: candidate.candidateResume?.resumeParsedText ?? "",
        };
      }
    }

    const newInterviewId = await handleStartRecruiterSession(sessionData);
    // The interview's own id, set by the server (ending the interview and the
    // video webhooks look it up by this field).
    await updateDocument(
      String(newInterviewId),
      { interviewId: String(newInterviewId) } as Partial<SessionInterview>,
      DBCollectionsEnum.interviews
    );
    console.log(
      `ℹ️   Interview Route. InterviewId:>>> ${
        newInterviewId
      }`
    );

    response.status(200).json({
      results: `✅ Session data saved into DB successfully.`,
      interviewId: newInterviewId,
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to save session data to DB:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const SESSION_UPDATE_FIELDS = [
  "date",
  "jobDetails",
  "candidateInfo",
  "candidateRelevancy",
  "customTavusConfig",
  "locale",
] as const;

export const pickSessionUpdate = (input: unknown): Record<string, unknown> => {
  const picked: Record<string, unknown> = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return picked;
  for (const key of SESSION_UPDATE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, key)) picked[key] = (input as Record<string, unknown>)[key];
  }
  return picked;
};

export const updateSessionData = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { interviewId } = request.params;
  // Only what the interview form sends. Ownership and result links
  // (companyId, jobId, userId, jobApplicationId, transcriptId, evaluationId...)
  // decide who may read the interview, so the client cannot set them.
  const sessionDataToUpdate = pickSessionUpdate(request.body?.sessionData) as Partial<SessionInterview>;

  if (!interviewId) {
    return response
      .status(400)
      .json({ error: "⚠️  Interview ID is required for update." });
  }
  if (Object.keys(sessionDataToUpdate).length === 0) {
    return response.status(400).json({ error: "⚠️  Nothing to update." });
  }

  try {
    console.log(`ℹ️  Interview Route. Updating Interview ID: ${interviewId}`);

    const updatedSession = await handleUpdateRecruiterSession(
      interviewId,
      sessionDataToUpdate
    );

    if (!updatedSession) {
      return response.status(404).json({ error: "❌ Session not found." });
    }

    response.status(200).json({
      results: `✅ Session data for ID ${interviewId} updated successfully.`,
      session: updatedSession,
    });
  } catch (error: any) {
    console.error(`❌ Failed to update session ${interviewId}!`, {
      interviewId,
      message: error.message,
      name: error.name,
    });
    next({
      message: `❌ Failed to update session:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const candidateRelevancyCheck = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const filesArray = request.files?.[CONFIG.REQUEST_FILE_NAME as string] as
    | Express.Multer.File[]
    | undefined;
  const sessionDataString = request.body.sessionData;

  try {
    if (!filesArray || filesArray.length === 0) {
      return response.status(400).json({ error: "❌ Resume file is missing." });
    }
    if (!sessionDataString) {
      return response
        .status(400)
        .json({ error: "❌ Session data is missing." });
    }

    const actualUploadedFileObject = filesArray[0];
    const sessionData = JSON.parse(sessionDataString) as SessionInterview;

    console.log(
      "🛠️  Interview Route. Pass Candidate Info to Openai for relevancy check:>>>"
    );

    const relevancyDetails = await handleCandidateRelevancyCheck(
      actualUploadedFileObject,
      sessionData
    );

    response.status(200).json({
      message: "Relevancy check completed.",
      isRelevant: relevancyDetails.isRelevant,
      reason: relevancyDetails.reason,
    });
  } catch (error: any) {
    next({
      message: `❌ Failed during candidate relevancy check:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const startVideoInterview = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const sessionData = request.body.sessionData as SessionInterview;

  if (!sessionData || !sessionData.interviewId) {
    return response
      .status(400)
      .json({ error: "⚠️  Interview ID is required for update." });
  }

  try {
    console.log(`ℹ️  Starting Interview Conversation...`);

    const videInterviewResponse = await handleStartVideoInterview(sessionData);

    const sessionFromDb = (await getDocumentFromDb(
      new ObjectId(sessionData.interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!sessionFromDb) {
      return response.status(404).json({
        error:
          "❌ Interview Session not found. Video Interview cannot be started.",
      });
    }

    await handleUpdateRecruiterSession(sessionData.interviewId, {
      ...sessionFromDb,
      videoInterview: {
        isStarted: true,
        isCompleted: false,
        conversation: videInterviewResponse,
      },
    });

    console.log(`✅ Video interview started successfully.`, {
      videInterviewResponse,
    });

    response.status(200).json(videInterviewResponse);
  } catch (error: any) {
    // Delete the interview session as the interview failed to start
    await deleteDocument(sessionData.interviewId, DBCollectionsEnum.interviews);

    next({
      message: `❌ Failed to start video interview:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const endVideoInterview = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const conversationId = request.body.conversationId as string;

  if (!conversationId) {
    return response
      .status(400)
      .json({ error: "⚠️  Conversation ID is required for update." });
  }

  try {
    console.log(
      `ℹ️   Interview Route. Ending Interview with conversation ID: ${conversationId}`
    );

    const hasEnded = await handleEndVideoInterview(conversationId);
    const sessionFromDb = (await getDocumentByFieldFromDb(
      "videoInterview.conversation.conversationId",
      conversationId,
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!sessionFromDb || !sessionFromDb.interviewId) {
      return response.status(404).json({
        error:
          "❌ Interview Session not found. The ended video Interview cannot be updated in database.",
      });
    }

    if (!sessionFromDb) {
      response.status(404).json("❌ Conversation not found.");
    }

    const mainInterviewDoc = (await handleUpdateRecruiterSession(
      sessionFromDb.interviewId,
      {
        ...sessionFromDb,

        videoInterview: {
          ...sessionFromDb.videoInterview,
          isStarted: true,
          isCompleted: hasEnded,
          conversation: {
            ...sessionFromDb.videoInterview.conversation,
            status: hasEnded
              ? "ended"
              : sessionFromDb.videoInterview.conversation.status,
          },
        },
      }
    )) as SessionInterview | null;

    if (!mainInterviewDoc) {
      return response.status(404).json({
        error:
          "❌ Interview Session not found. The main interview document cannot be updated in database.",
      });
    }

    response.status(200).json(mainInterviewDoc.videoInterview);
  } catch (error: any) {
    next({
      message: `❌ Failed to end video interview:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const videoInterviewWebhook = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log("🔄 Received request for Tavus video interview webhook.");
  const payload = request.body as TavusWebhookPayload;

  try {
    const result = await handleTavusConversationWebhook(payload);

    if (result === null) {
      // Service indicated session not found for the given conversation_id
      return response.status(200).json({
        message: `Webhook acknowledged. Session not found for conversation_id: ${payload.conversation_id}.`,
      });
    } else if (result === undefined) {
      // Service indicated an unhandled event type or no action taken
      return response.status(200).json({
        message: `Webhook acknowledged. Event type ${payload.event_type} processed with no specific session update.`,
      });
    } else {
      // Session found and potentially updated
      return response.status(200).json({
        message: "Webhook processed successfully.",
        session: result,
      });
    }
  } catch (error: any) {
    if (error.message === "Missing conversation_id in webhook payload") {
      return response.status(400).json({ error: error.message });
    }
    // For other errors, pass to the global error handler
    return next({
      message: `❌ Error processing Tavus webhook in controller:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getTavusConversationById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const conversationId = request.params.conversationId;
  console.log(
    `ℹ️  Fetching Conversation ${conversationId} Details from Tavus API.`
  );

  try {
    const conversation = await fetchTavusConversationById(conversationId);

    if (conversation) {
      response.status(200).json(conversation);
    } else {
      response.status(404).json({ error: "❌ Conversation not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Error fetching Tavus conversation:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getAllTavusConversations = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching All Conversations from Tavus API.`);

  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌  Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }

  try {
    const conversations = await fetchTavusAllConversations();

    if (conversations && conversations.length > 0) {
      response.status(200).json(conversations);
    } else {
      response.status(404).json({ error: "❌ Conversation not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Error fetching Tavus conversations:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getAllInterviews = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all interviews from database.`);

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    const interviews = await fetchAllInterviewsFromDb(pageNumber, pageSize);

    if (interviews && interviews.results.length > 0) {
      response.status(200).json(interviews);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Error fetching all interviews:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getAllPublicInterviews = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all public interviews from database.`);

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    const interviews = await fetchAllPublicInterviewsFromDb(
      pageNumber,
      pageSize
    );

    if (interviews && interviews.results.length > 0) {
      response.status(200).json(interviews);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Error fetching all public interviews:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getInterviewsByCompanyId = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const companyId = request.params.companyId;
  const user = request.user; // From authentication middleware
  console.log(
    `ℹ️  Fetching interviews for company ${companyId} from database.`
  );

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    if (!companyId) {
      return response.status(400).json({
        error: "⚠️  Company ID is required.",
      });
    }

    // Security check: ensure user can only access their own company's interviews
    if (!user || user.companyId !== companyId) {
      return response.status(403).json({
        error:
          "❌ Forbidden: You can only access interviews from your own company.",
      });
    }

    const interviews = await fetchInterviewsByCompanyId(
      companyId,
      pageNumber,
      pageSize
    );

    if (interviews && interviews.results.length > 0) {
      response.status(200).json(interviews);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch interviews for company ${companyId}:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

export const getInterviewWithDetailsById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const interviewId = request.params.interviewId;
  console.log(
    `ℹ️  Fetching Interview Details by Id: ${interviewId} from Database.`
  );

  try {
    const interview = await fetchInterviewWithDetailsById(interviewId);

    if (interview) {
      response.status(200).json(interview);
    } else {
      response.status(404).json({ error: "❌ Interview not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch interview with details by id ${interviewId}:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getInterviewById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const interviewId = request.params.interviewId;
  console.log(
    `ℹ️  Fetching Interview Details by Id: ${interviewId} from Database.`
  );

  try {
    const interview = await fetchInterviewById(interviewId);

    if (interview) {
      response.status(200).json(interview);
    } else {
      response.status(404).json({ error: "❌ Interview not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch interview by id ${interviewId}:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getConversationTranscriptById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const transcriptId = request.params.transcriptId;
  console.log(
    `ℹ️  Fetching Interview Transcript Details by Id ${transcriptId} from database.`
  );

  try {
    const transcript = await fetchConversationTranscriptById(transcriptId);

    if (transcript) {
      response.status(200).json(transcript);
    } else {
      response.status(404).json({ error: "❌ Transcript not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch interview transcript by id ${transcriptId}:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getCandidateEvaluationById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const evaluationId = request.params.evaluationId;
  console.log(
    `ℹ️  Fetching Interview Evaluation Details by Id ${evaluationId} from database.`
  );

  try {
    const evaluation = await fetchCandidateEvaluationById(evaluationId);

    if (evaluation) {
      response.status(200).json(evaluation);
    } else {
      response.status(404).json({ error: "❌ Evaluation not found." });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch interview evaluation by id ${evaluationId}:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getCallDurationByInterviewId = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const interviewId = request.params.interviewId;
  console.log(
    `ℹ️  Fetching Call Duration Details by Interview Id: ${interviewId} from database.`
  );

  try {
    const durationData = await handleGetCallDuration(interviewId);

    if (durationData) {
      response.status(200).json({
        message: "Call duration data retrieved successfully.",
        results: durationData,
      });
    } else {
      response.status(404).json({
        error: "❌ Interview not found or no duration data available.",
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch call duration for interview ${interviewId}:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const processInterviewBilling = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const interviewId = request.params.interviewId;
  const user = request.user; // From authentication middleware

  console.log(
    `💳 Processing billing for interview ${interviewId} (manual trigger)`
  );

  try {
    if (!interviewId) {
      return response.status(400).json({
        error: "⚠️ Interview ID is required.",
      });
    }

    // Get the interview to verify company access
    const interview = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!interview) {
      return response.status(404).json({
        error: "❌ Interview not found.",
      });
    }

    // Security check: ensure user can only access their own company's interviews
    if (!user || user.companyId !== interview.companyId) {
      return response.status(403).json({
        error:
          "❌ Forbidden: You can only process billing for interviews from your own company.",
      });
    }

    // Process billing with retry logic
    const billingResult = await processInterviewBillingWithRetry(interviewId);

    if (billingResult.success) {
      response.status(200).json({
        message: "✅ Billing processed successfully.",
        results: {
          interviewId,
          companyAdminUser: {
            email: billingResult.companyAdminUser?.email,
            name: billingResult.companyAdminUser?.name,
          },
          updatedMinutesCounter: billingResult.updatedMinutesCounter,
          retriesUsed: billingResult.retriesUsed,
        },
      });
    } else {
      response.status(400).json({
        error: "❌ Billing processing failed.",
        details: billingResult.error,
        retriesUsed: billingResult.retriesUsed,
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to process billing for interview ${interviewId}:>>> ${error.message}`,
      name: error.name,
    });
  }
  return;
};

export const uploadScreenshot = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const { interviewId } = request.params;
  const screenshotFile = request.file;

  console.log("🔍 Uploading screenshot for interview:>>>", interviewId);

  try {
    if (!interviewId) {
      return response.status(400).json({
        error: "❌ Interview ID is required",
      });
    }

    if (!screenshotFile) {
      return response.status(400).json({
        error: "❌ Screenshot file is required",
      });
    }

    if (!screenshotFile.mimetype.startsWith("image/")) {
      return response.status(400).json({
        error: "❌ File must be an image",
      });
    }

    const interview = await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    );

    if (!interview) {
      return response.status(404).json({
        error: "Interview not found",
      });
    }
    // Create temporary file from buffer
    const { tempFilePath, cleanup } = createTempFileFromBuffer(
      screenshotFile,
      "screenshot"
    );

    // Upload to Google Cloud Storage
    const screenshotUrl = await uploadFileToGCS({
      localFilePath: tempFilePath,
      id: interviewId,
      destinationType: GCStorageDestinationType.SCREENSHOT,
      filename: screenshotFile.originalname,
    });

    await updateDocument(
      interviewId,
      {
        "videoInterview.screenshotsUrls": [
          ...(interview.videoInterview.screenshotsUrls || []),
          screenshotUrl,
        ],
      },
      DBCollectionsEnum.interviews
    );

    // Clean up temporary file
    cleanup();

    console.log(
      `✅ Screenshot saved in GCS for interview ${interviewId}: ${screenshotUrl}`
    );

    response.status(200).json({
      success: true,
      localPath: screenshotUrl,
      message: "Screenshot saved in GCS",
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to upload screenshot for interview ${interviewId}:>>> ${error.message}`,
      name: error.name,
    });
  }

  return;
};

const InterviewController = {
  saveSessionData,
  updateSessionData,
  candidateRelevancyCheck,
  startVideoInterview,
  endVideoInterview,
  videoInterviewWebhook,
  getTavusConversationById,
  getAllTavusConversations,
  getAllInterviews,
  getAllPublicInterviews,
  getInterviewsByCompanyId,
  getInterviewWithDetailsById,
  getInterviewById,
  getConversationTranscriptById,
  getCandidateEvaluationById,
  getCallDurationByInterviewId,
  processInterviewBilling,
  uploadScreenshot,
};

export default InterviewController;
