import {
  ApplicationTranscriptionReadyProperties,
  TavusWebhookPayload,
  TavusWebhookTranscriptEntry,
} from "../../models/types/tavus/webhook";
import { DBCollectionsEnum, getDocumentFromDb } from "../../models/mongoDb";
import {
  createDocument,
  updateDocument,
} from "../../models/mongoDb/crudOperations";

import { ObjectId } from "mongodb";
import { SessionInterview } from "../interview/interviewService";
// import { SupportedLanguages } from "src/utils/languages";
import { getEvaluationPrompt } from "./evaluationPrompt";
import { getOpenAIChatCompletion } from "../openai/openaiService";

export interface CandidateEvaluation {
  _id?: ObjectId;
  interviewId: string;
  conversationId: string;
  overallScore: number;
  appearance: string;
  behaviorAndAction: string;
  screenActivity: string;
  emotionalState: string;
  notes: string;
  createdAt: Date;
}

export interface CandidateEvaluationProps {
  interviewId: string;
  conversationId: string;
}

export const handleInterviewEvaluation = async (
  props: CandidateEvaluationProps
): Promise<ObjectId | null> => {
  const { interviewId, conversationId } = props;

  try {
    console.log(
      `🧪 [EvaluationService] Starting evaluation for interviewId: ${interviewId}`
    );

    const interview = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!interview) {
      console.error(
        `❌ [EvaluationService] RecruiterSession not found for interviewId: ${interviewId}`
      );
      return null;
    }

    const currentTranscriptId = interview.transcriptId;

    if (!currentTranscriptId) {
      console.warn(
        `❌ [EvaluationService] Missing transcriptId (${interview.transcriptId}) or analysisId (${interview.analysisId}) for interviewId: ${interviewId}. Evaluation cannot proceed yet.`
      );
      return null;
    }

    if (!interview.jobDetails?.jobDescription) {
      console.warn(
        `❌ [EvaluationService] Missing job description for interviewId: ${interviewId}.`
      );
      // Consider if this is critical enough to stop evaluation
    }
    if (!interview.candidateInfo?.resumeParsedText) {
      console.warn(
        `❌ [EvaluationService] Missing parsed resume text for interviewId: ${interviewId}.`
      );
      // Consider if this is critical enough to stop evaluation
    }

    const transcriptData = (await getDocumentFromDb(
      new ObjectId(interview.transcriptId),
      DBCollectionsEnum.interviews_transcripts
    )) as TavusWebhookPayload | null;

    const analysisData = (await getDocumentFromDb(
      new ObjectId(interview.analysisId),
      DBCollectionsEnum.interviews_analysis
    )) as TavusWebhookPayload | null;

    if (!transcriptData) {
      console.error(
        `❌ [EvaluationService] Missing transcript or analysis data from DB for interviewId: ${interviewId}`
      );
      return null;
    }

    const jobDescription = interview.jobDetails.jobDescription;
    const resumeParsedText = interview.candidateInfo.resumeParsedText;
    const transcriptProperties =
      transcriptData.properties as ApplicationTranscriptionReadyProperties;
    const transcriptContent = transcriptProperties.transcript
      ?.map(
        (t: TavusWebhookTranscriptEntry) =>
          t.role !== "system" && `${t.role}: ${t.content}`
      )
      .join("\n");
    const perceptionContent = JSON.stringify(analysisData?.properties, null, 2);

    // Simple data quality validation
    const transcriptLength =
      transcriptContent?.split("\n").filter((line) => line.trim()).length || 0;
    const hasValidPerception =
      perceptionContent &&
      perceptionContent !== "null" &&
      perceptionContent !== "{}";
    const isPoorData = transcriptLength < 3 && !hasValidPerception;

    const evaluationPrompt = getEvaluationPrompt(
      jobDescription,
      resumeParsedText,
      transcriptContent,
      perceptionContent,
      interview.jobDetails.interviewLanguage || interview.locale,
      isPoorData
    );

    const openaiResponse = await getOpenAIChatCompletion<
      Omit<CandidateEvaluation, "_id" | "interviewId" | "createdAt">
    >({
      prompt: evaluationPrompt,
    });

    console.log(`ℹ️ openaiResponse`, {
      overallScore: openaiResponse.overallScore,
    });

    if (!openaiResponse) {
      console.error(
        `[EvaluationService] No response from OpenAI for interviewId: ${interviewId}`
      );
      return null;
    }

    const evaluationToSave: Omit<CandidateEvaluation, "_id"> = {
      ...openaiResponse,
      interviewId,
      conversationId,
      createdAt: new Date(),
    };
    const newEvaluationId = await createDocument(
      evaluationToSave,
      DBCollectionsEnum.interviews_evaluations
    );

    console.log(
      `✅ [EvaluationService] Candidate evaluation saved with ID: ${newEvaluationId} for interviewId: ${interviewId}`
    );
    const updatedInterview = (await updateDocument(
      interviewId,
      { evaluationId: newEvaluationId },
      DBCollectionsEnum.interviews
    )) as unknown as SessionInterview;

    if (updatedInterview.candidateId) {
      // Save the evaluation to the candidate
      await updateDocument(
        updatedInterview.candidateId,
        { overallScore: openaiResponse.overallScore },
        DBCollectionsEnum.candidates
      );

      console.log(
        `✅ [EvaluationService] Candidate ${updatedInterview.candidateId} updated with overallScore: ${openaiResponse.overallScore}`
      );
    }

    if (interview.jobApplicationId) {
      // Save the evaluation to the job application
      await updateDocument(
        interview.jobApplicationId,
        { interviewScore: openaiResponse.overallScore },
        DBCollectionsEnum.jobs_applications
      );
      console.log(
        `✅ [EvaluationService] Job Application ${interview.jobApplicationId} updated with interviewScore: ${openaiResponse.overallScore}`
      );
    }

    console.log(
      `✅ [EvaluationService] RecruiterSession ${interviewId} updated with evaluationId: ${newEvaluationId.toString()}`
    );

    return newEvaluationId;
  } catch (error) {
    console.error(
      `❌ [EvaluationService] Error during candidate evaluation for interviewId ${interviewId}:`,
      error
    );
    return null;
  }
};
