import {
  ApplicationPerceptionAnalysisProperties,
  ApplicationTranscriptionReadyProperties,
  TavusWebhookPayload,
  TavusWebhookPayloadEventTypesEnum,
} from "../../models/types/tavus/webhook";
import {
  DBCollectionsEnum,
  getDocumentByFieldFromDb,
} from "../../models/mongoDb";
import {
  createDocument,
  updateDocument,
} from "../../models/mongoDb/crudOperations";
import {
  handleCallEnd,
  handleCallStart,
} from "../interview/callDurationService";

import { JobApplicationStatus } from "../../models/types/jobApplication";
import { ObjectId } from "mongodb";
import { SessionInterview } from "../interview/interviewService";
// import { SupportedLanguages } from "../../utils/languages";
import { getDocumentFromDb } from "../../models/mongoDb";
import { handleInterviewEvaluation } from "../evaluation/evaluationService";
import { handleUpdateJobApplicationStatus } from "../jobs/jobApplicationsService";
import { processInterviewBillingWithRetry } from "../interview/billingService";

/**
 * Helper: Check if both transcript and analysis are present for the interview
 */
const shouldEvaluateInterview = async (
  interviewId: string
): Promise<boolean> => {
  try {
    const interview = await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    );
    return Boolean(interview?.transcriptId && interview?.analysisId);
  } catch (e) {
    console.error("Error checking evaluation readiness:", e);
    return false;
  }
};

/**
 * Simple in-memory timeout map for fallback evaluation.
 * Note: This is not persistent and will reset on server restart.
 */
const evaluationTimeouts: { [interviewId: string]: NodeJS.Timeout } = {};
const EVALUATION_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export const scheduleFallbackEvaluation = (
  interviewId: string,
  conversationId: string
) => {
  // If a timeout already exists, do nothing
  if (evaluationTimeouts[interviewId]) return;

  evaluationTimeouts[interviewId] = setTimeout(async () => {
    try {
      console.log(
        `⏰ Fallback: Triggering evaluation for interviewId=${interviewId} after waiting for missing TAVUS event.`
      );
      await handleInterviewEvaluation({
        interviewId,
        conversationId,
      });
    } catch (e) {
      console.error("Error in fallback evaluation:", e);
    } finally {
      delete evaluationTimeouts[interviewId];
    }
  }, EVALUATION_TIMEOUT_MS);
};

const clearFallbackEvaluation = (interviewId: string) => {
  if (evaluationTimeouts[interviewId]) {
    clearTimeout(evaluationTimeouts[interviewId]);
    delete evaluationTimeouts[interviewId];
  }
};

export const handleSaveTranscript = async (
  payload: TavusWebhookPayload,
  interviewId: string
): Promise<ObjectId | undefined> => {
  console.log(
    `📝 Processing transcript for conversation_id: ${payload.conversation_id}`
  );

  try {
    const dataToSave = {
      ...payload,
      interviewId,
    };

    const newTranscriptId = await createDocument(
      dataToSave,
      DBCollectionsEnum.interviews_transcripts
    );
    console.log(
      `✅ Transcript saved to DB with ID: ${newTranscriptId} for conversation_id: ${payload.conversation_id}`
    );

    (await updateDocument(
      interviewId,
      { transcriptId: newTranscriptId },
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    console.log(
      "✅ Updated main interview document with new TranscriptDocId:>>>"
    );

    return newTranscriptId;
  } catch (error) {
    console.error(
      `❌ Error saving transcript for conversation_id ${payload.conversation_id} to DB:`,
      error
    );
    throw new Error(
      `Failed to save transcript: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const handleSaveAnalysis = async (
  payload: TavusWebhookPayload,
  interviewId: string
): Promise<ObjectId | undefined> => {
  console.log(
    `🤔 Processing perception for conversation_id: ${payload.conversation_id}`
  );

  console.log(
    `🤔 Perception Data to Save: ${JSON.stringify(
      {
        ...payload,
        interviewId,
      },
      null,
      2
    )}`
  );

  try {
    const dataToSave = {
      ...payload,
      interviewId,
    };

    const newAnalysisId = await createDocument(
      dataToSave,
      DBCollectionsEnum.interviews_analysis
    );
    console.log(
      `✅ Perception saved to DB with ID: ${newAnalysisId} for conversation_id: ${payload.conversation_id}`
    );

    (await updateDocument(
      interviewId,
      { analysisId: newAnalysisId },
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    console.log(
      `✅ Updated main interview document with new AnalysisDocId: ${newAnalysisId}`
    );
    return newAnalysisId;
  } catch (error) {
    throw new Error(
      `❌ Failed to save perception analysis: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const handleTavusConversationWebhook = async (
  payload: TavusWebhookPayload
): Promise<SessionInterview | null | undefined> => {
  const eventType = payload.event_type;
  const conversationId = payload.conversation_id;

  console.log(
    `🛠️  Tavus Webhook: Event Type:>>> '${eventType}' -- Conversation ID:>>> ${conversationId}`
  );

  if (!conversationId) {
    console.error("❌ Tavus Webhook: Missing conversation_id in payload.");
    throw new Error("Missing conversation_id in webhook payload");
  }

  try {
    const interview = (await getDocumentByFieldFromDb(
      "videoInterview.conversation.conversationId",
      conversationId,
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!interview || !interview.interviewId) {
      console.error(
        `❌ Tavus Webhook: No session found for conversation_id ${conversationId}`
      );
      return null;
    }

    switch (eventType) {
      case TavusWebhookPayloadEventTypesEnum.SYSTEM_ReplicaJoined:
        console.log(
          `🤖 Event ${TavusWebhookPayloadEventTypesEnum.SYSTEM_ReplicaJoined} for conversation: ''${conversationId}''. Replica joined the call.`
        );

        // Handle call start with timestamp
        if (payload.timestamp) {
          await handleCallStart(
            interview.interviewId,
            payload.timestamp,
            interview.jobApplicationId
          );
        } else {
          console.warn(
            `⚠️ No timestamp provided for replica_joined event in conversation ${conversationId}`
          );
        }
        break;

      case TavusWebhookPayloadEventTypesEnum.SYSTEM_ShutDown:
        console.log(
          `🔌 Event ${TavusWebhookPayloadEventTypesEnum.SYSTEM_ShutDown} for conversation: ''${conversationId}''.`
        );

        // Handle call end with timestamp
        if (payload.timestamp) {
          const durationData = await handleCallEnd(
            interview.interviewId,
            payload.timestamp
          );
          if (durationData) {
            console.log(
              `📊 Call duration data: ${JSON.stringify(durationData)}`
            );
          }

          // Process billing for the completed interview
          console.log(
            `💳 Processing billing for completed interview ${interview.interviewId}`
          );
          try {
            const billingResult = await processInterviewBillingWithRetry(
              interview.interviewId
            );
            if (billingResult.success) {
              console.log(
                `✅ Billing processed successfully for interview ${interview.interviewId}`
              );
              console.log(
                `   Company Admin: ${billingResult.companyAdminUser?.email}`
              );
              console.log(
                `   Updated Minutes Counter: ${billingResult.updatedMinutesCounter}`
              );
            } else {
              console.error(
                `❌ Billing processing failed for interview ${interview.interviewId}:`,
                billingResult.error
              );
            }
          } catch (billingError) {
            console.error(
              `❌ Error processing billing for interview ${interview.interviewId}:`,
              billingError
            );
          }

          // Update job application status to INTERVIEWED
          if (interview.jobApplicationId) {
            console.log(
              `👤 Updating job application status to INTERVIEWED for job application ${interview.jobApplicationId}`
            );
            try {
              await handleUpdateJobApplicationStatus(
                interview.jobApplicationId,
                JobApplicationStatus.INTERVIEWED
              );
              console.log(
                `✅ Job application status updated successfully to INTERVIEWED for job application ${interview.jobApplicationId}`
              );
            } catch (jobApplicationStatusError) {
              console.error(
                `❌ Error updating job application status for job application ${interview.jobApplicationId}:`,
                jobApplicationStatusError
              );
            }
          } else {
            console.warn(
              `⚠️ No jobApplicationId found in session for interview ${interview.interviewId}, cannot update job application status`
            );
          }
        } else {
          console.warn(
            `⚠️ No timestamp provided for system_shutdown event in conversation ${conversationId}`
          );

          // Fallback: mark as completed without duration calculation
          const currentSession = { ...interview };
          if (currentSession.videoInterview.conversation) {
            currentSession.videoInterview.isCompleted = true;
            currentSession.videoInterview.conversation.status = "ended";

            (await updateDocument(
              interview.interviewId,
              currentSession,
              DBCollectionsEnum.interviews
            )) as SessionInterview | null;
          }

          // Even without timestamp, try to process billing with retry logic
          console.log(
            `💳 Attempting billing processing for interview ${interview.interviewId} (no timestamp)`
          );
          try {
            const billingResult = await processInterviewBillingWithRetry(
              interview.interviewId
            );
            if (billingResult.success) {
              console.log(
                `✅ Billing processed successfully for interview ${interview.interviewId}`
              );
            } else {
              console.error(
                `❌ Billing processing failed for interview ${interview.interviewId}:`,
                billingResult.error
              );
            }
          } catch (billingError) {
            console.error(
              `❌ Error processing billing for interview ${interview.interviewId}:`,
              billingError
            );
          }

          // Update job application status to INTERVIEWED (fallback case)
          if (interview.jobApplicationId) {
            console.log(
              `👤 Updating job application status to INTERVIEWED for job application ${interview.jobApplicationId} (fallback case)`
            );
            try {
              await handleUpdateJobApplicationStatus(
                interview.jobApplicationId,
                JobApplicationStatus.INTERVIEWED
              );
              console.log(
                `✅ Job application status updated successfully to INTERVIEWED for job application ${interview.jobApplicationId} (fallback case)`
              );
            } catch (jobApplicationStatusError) {
              console.error(
                `❌ Error updating job application status for job application ${interview.jobApplicationId} (fallback case):`,
                jobApplicationStatusError
              );
            }
          } else {
            console.warn(
              `⚠️ No jobApplicationId found in session for interview ${interview.interviewId}, cannot update job application status (fallback case)`
            );
          }
        }

        break;

      case TavusWebhookPayloadEventTypesEnum.APPLICATION_RecordingReady:
        console.log(
          `📹 Event ${TavusWebhookPayloadEventTypesEnum.APPLICATION_RecordingReady} for conversation: ''${conversationId}''.`
        );
        try {
          const properties = payload.properties as any;
          const recordingUrl: string | undefined = properties?.recording_url;

          if (!recordingUrl) {
            console.warn(
              "⚠️ RecordingReady received without recording_url; skipping processing"
            );
            break;
          }
        } catch (error) {
          console.error("❌ Failed handling RecordingReady:", error);
        }
        break;

      case TavusWebhookPayloadEventTypesEnum.APPLICATION_TranscriptionReady:
        const transcriptionProperties =
          payload.properties as ApplicationTranscriptionReadyProperties;
        console.log(
          `📝 Event ${TavusWebhookPayloadEventTypesEnum.APPLICATION_TranscriptionReady} for conversation: ''${conversationId}''.`
        );

        try {
          await handleSaveTranscript(
            {
              ...payload,
              properties: transcriptionProperties,
            },
            interview.interviewId
          );

          // If both transcript and analysis are present, always re-evaluate (even if fallback already ran)
          if (await shouldEvaluateInterview(interview.interviewId)) {
            clearFallbackEvaluation(interview.interviewId);
            console.log(
              "🔄 Both transcript and perception analysis are now available. Re-running candidate evaluation with full data."
            );
            await handleInterviewEvaluation({
              interviewId: interview.interviewId,
              conversationId,
            });
          } else {
            // Schedule fallback evaluation in case perception never arrives
            scheduleFallbackEvaluation(interview.interviewId, conversationId);
            console.log(
              "⏳ Waiting for perception analysis before evaluating candidate. Fallback evaluation scheduled."
            );
          }
        } catch (error) {
          throw error;
        }
        break;

      case TavusWebhookPayloadEventTypesEnum.APPLICATION_PerceptionAnalysis:
        const perceptionProperties =
          payload.properties as ApplicationPerceptionAnalysisProperties;
        console.log(
          `🧐 Event ${TavusWebhookPayloadEventTypesEnum.APPLICATION_PerceptionAnalysis} for conversation: ''${conversationId}''.`
        );

        try {
          await handleSaveAnalysis(
            {
              ...payload,
              properties: perceptionProperties,
            },
            interview.interviewId
          );

          // If both transcript and analysis are present, always re-evaluate (even if fallback already ran)
          if (await shouldEvaluateInterview(interview.interviewId)) {
            clearFallbackEvaluation(interview.interviewId);
            console.log(
              "🔄 Both transcript and perception analysis are now available. Re-running candidate evaluation with full data."
            );
            await handleInterviewEvaluation({
              interviewId: interview.interviewId,
              conversationId,
            });
          } else {
            // Schedule fallback evaluation in case transcript never arrives
            scheduleFallbackEvaluation(interview.interviewId, conversationId);
            console.log(
              "⏳ Waiting for transcript before evaluating candidate. Fallback evaluation scheduled."
            );
          }
        } catch (error) {
          throw error;
        }
        break;

      default:
        console.log(`🤷‍♀️ Unhandled Tavus event type: ${eventType}`);
        console.log(
          `🧮 Full payload for unhandled event: ${JSON.stringify(
            payload,
            null,
            2
          )}`
        );
        return undefined;
    }

    return interview;
  } catch (error) {
    console.error(
      `❌ Error processing Tavus webhook for conversation ${conversationId}:`,
      error
    );
    throw error;
  }
};
