import {
  ApplicationTranscriptionReadyProperties,
  TavusWebhookPayload,
  TavusWebhookTranscriptEntry,
} from "../../models/types/tavus/webhook";
import { DBCollectionsEnum, getDocumentFromDb } from "../../models/mongoDb";
import {
  MappedTavusConversationDetails,
  TavusApiConversationDetails,
  TavusApiFaceDetails,
  TavusApiPalDetails,
  TavusConversationDetails,
} from "../../models/types/tavus/callConfig";

import CONFIG from "../../config";
import { CandidateEvaluation } from "../evaluation/evaluationService";
import END_POINTS from "../../models/endpoints";
import { ObjectId } from "mongodb";
import { SessionInterview } from "../interview/interviewService";
import axios from "axios";

interface TavusListResponse<T> {
  data: T[];
}

/** Normalize PAL API responses. */
const normalizePalDetails = (data: any): TavusApiPalDetails => ({
  pal_id: data.pal_id,
  pal_name: data.pal_name,
  description: data.description,
  pipeline_mode: data.pipeline_mode,
  system_prompt: data.system_prompt,
  context: data.context,
  layers: data.layers,
  default_face_id: data.default_face_id,
  custom_greeting: data.custom_greeting,
  created_at: data.created_at,
  updated_at: data.updated_at,
  type: data.type ?? "custom",
});

/** Normalize Face API responses. */
const normalizeFaceDetails = (data: any): TavusApiFaceDetails => ({
  id: data.face_id ?? data.id,
  name: data.face_name ?? data.name ?? data.id,
  description: data.description,
  type: data.type ?? "custom",
});

const mapConversationDetails = (
  conversation: TavusApiConversationDetails
): TavusConversationDetails => ({
  conversationId: conversation.conversation_id,
  conversationName: conversation.conversation_name,
  conversationUrl: conversation.conversation_url,
  callbackUrl: conversation.callback_url,
  status: conversation.status,
  faceId: conversation.face_id ?? "",
  palId: conversation.pal_id ?? "",
  createdAt: conversation.created_at,
  updatedAt: conversation.updated_at,
});

export const fetchTavusFaces = async (): Promise<TavusApiFaceDetails[]> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌  Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<TavusListResponse<any> | any[]>(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_ALL_FACES}`,
      {
        headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
      }
    );
    const items = Array.isArray(response.data)
      ? response.data
      : (response.data as TavusListResponse<any>).data || [];
    return items.map(normalizeFaceDetails);
  } catch (error: any) {
    console.error("❌  Error fetching Tavus faces:", {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const fetchTavusPals = async (): Promise<TavusApiPalDetails[]> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌  Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<TavusListResponse<any> | any[]>(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_ALL_PALS}`,
      {
        headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
      }
    );
    const items = Array.isArray(response.data)
      ? response.data
      : (response.data as TavusListResponse<any>).data || [];
    return items.map(normalizePalDetails);
  } catch (error: any) {
    console.error("❌  Error fetching Tavus PALs:", {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const fetchTavusFaceById = async (
  faceId: string
): Promise<TavusApiFaceDetails | null> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_FACE_BY_ID(faceId)}`,
      {
        headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
      }
    );
    return normalizeFaceDetails(response.data);
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      console.warn(`Tavus face with ID "${faceId}" not found.`);
      return null;
    }
    console.error(`❌ Error fetching Tavus face by ID "${faceId}":`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
      faceId,
    });
    throw error;
  }
};

export const fetchTavusPalById = async (
  palId: string
): Promise<TavusApiPalDetails> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_PAL_BY_ID(palId)}`,
      { headers: { "x-api-key": CONFIG.TAVUS_API_KEY } }
    );
    return normalizePalDetails(response.data);
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      console.warn(`Tavus PAL with ID "${palId}" not found.`);
      throw error;
    }
    console.error(`❌ Error fetching Tavus PAL by ID "${palId}":`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
      palId,
    });
    throw error;
  }
};

export const fetchTavusConversationById = async (
  conversationId: string
): Promise<TavusConversationDetails | null> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }

  try {
    const response = await axios.get<TavusApiConversationDetails>(
      END_POINTS.INTERVIEW.TAVUS_API.GET_CONVERSATION_BY_ID(conversationId),
      {
        headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
      }
    );

    return mapConversationDetails(response.data);
  } catch (error: any) {
    console.error(
      `❌ Error fetching Tavus conversation by ID "${conversationId}":`,
      {
        errorMessage: error.message,
        responseStatus: error.response?.status,
        conversationId,
      }
    );
    throw error;
  }
};

export const fetchTavusAllConversations = async (): Promise<
  MappedTavusConversationDetails[]
> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }

  try {
    const response = await axios.get<
      TavusListResponse<TavusApiConversationDetails>
    >(`${END_POINTS.INTERVIEW.TAVUS_API.GET_ALL_CONVERSATIONS}?limit=200`, {
      headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
    });

    const mappedResponse: MappedTavusConversationDetails[] = response.data.data
      .reverse()
      .map((conversation) => mapConversationDetails(conversation));

    return mappedResponse;
  } catch (error: any) {
    console.error(`❌ Error fetching Tavus conversations:`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const fetchInterviewById = async (
  interviewId: string
): Promise<SessionInterview | null> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }

  try {
    const interviewResponse = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    console.log("✅ Fetched interview details successfully");

    return interviewResponse;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      console.warn(`Interview with ID "${interviewId}" not found.`);
      return null;
    }
    console.error(
      `❌ Error fetching interview by ID "${interviewId}":`,
      error.response?.data || error.message
    );
    throw new Error(
      `Failed to fetch interview by ID "${interviewId}": ${error.message}`
    );
  }
};

export const fetchConversationTranscriptById = async (
  transcriptId: string
): Promise<TavusWebhookTranscriptEntry[] | null> => {
  try {
    const response = (await getDocumentFromDb(
      new ObjectId(transcriptId),
      DBCollectionsEnum.interviews_transcripts
    )) as unknown as TavusWebhookPayload;
    const responseProperties =
      response.properties as ApplicationTranscriptionReadyProperties;

    console.log("✅ Fetched interview transcript successfully");

    return responseProperties.transcript;
  } catch (error: any) {
    console.error(
      `❌ Error fetching conversation transcript by ID "${transcriptId}":`,
      error.response?.data || error.message
    );
    throw error;
  }
};

export const fetchCandidateEvaluationById = async (
  evaluationId: string
): Promise<CandidateEvaluation | null> => {
  try {
    const response = (await getDocumentFromDb(
      new ObjectId(evaluationId),
      DBCollectionsEnum.interviews_evaluations
    )) as unknown as CandidateEvaluation;

    console.log("✅ Fetched interview evaluation successfully");

    return response;
  } catch (error: any) {
    console.error(
      `❌ Error fetching conversation evaluation by ID "${evaluationId}":`,
      error.response?.data || error.message
    );
    throw error;
  }
};
