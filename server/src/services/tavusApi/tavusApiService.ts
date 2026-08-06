import {
  ApplicationTranscriptionReadyProperties,
  TavusWebhookPayload,
  TavusWebhookTranscriptEntry,
} from "../../models/types/tavus/webhook";
import { DBCollectionsEnum, getDocumentFromDb } from "../../models/mongoDb";
import {
  MappedTavusConversationDetails,
  TavusApiConversationDetails,
  TavusApiPersonaDetails,
  TavusApiReplicaDetails,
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

export const fetchTavusReplicas = async (): Promise<
  TavusApiReplicaDetails[]
> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌  Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<
      TavusListResponse<TavusApiReplicaDetails> | TavusApiReplicaDetails[]
    >(`${END_POINTS.INTERVIEW.TAVUS_API.GET_ALL_REPLICAS}`, {
      headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
    });
    // The structure of the response might vary. Common patterns are an array directly, or an object with a 'data' property containing the array.
    return Array.isArray(response.data)
      ? response.data
      : (response.data as TavusListResponse<TavusApiReplicaDetails>).data || [];
  } catch (error: any) {
    console.error("❌  Error fetching Tavus replicas:", {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const fetchTavusPersonas = async (): Promise<
  TavusApiPersonaDetails[]
> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌  Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<
      TavusListResponse<TavusApiPersonaDetails> | TavusApiPersonaDetails[]
    >(`${END_POINTS.INTERVIEW.TAVUS_API.GET_ALL_PERSONAS}`, {
      headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
    });
    return Array.isArray(response.data)
      ? response.data
      : (response.data as TavusListResponse<TavusApiPersonaDetails>).data || [];
  } catch (error: any) {
    console.error("❌  Error fetching Tavus personas:", {
      errorMessage: error.message,
      responseStatus: error.response?.status,
    });
    throw error;
  }
};

export const fetchTavusReplicaById = async (
  replicaId: string
): Promise<TavusApiReplicaDetails | null> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<TavusApiReplicaDetails>(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_REPLICA_BY_ID(replicaId)}`,
      {
        headers: { "x-api-key": CONFIG.TAVUS_API_KEY },
      }
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      console.warn(`Tavus replica with ID "${replicaId}" not found.`);
      return null;
    }
    console.error(`❌ Error fetching Tavus replica by ID "${replicaId}":`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
      replicaId,
    });
    throw error;
  }
};

export const fetchTavusPersonaById = async (
  personaId: string
): Promise<TavusApiPersonaDetails> => {
  if (!CONFIG.TAVUS_API_KEY) {
    throw new Error(
      "❌ Tavus API key (TAVUS_API_KEY) is not configured in the environment."
    );
  }
  try {
    const response = await axios.get<TavusApiPersonaDetails>(
      `${END_POINTS.INTERVIEW.TAVUS_API.GET_PERSONA_BY_ID(personaId)}`,
      { headers: { "x-api-key": CONFIG.TAVUS_API_KEY } }
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      console.warn(`Tavus persona with ID "${personaId}" not found.`);
      throw error;
    }
    console.error(`❌ Error fetching Tavus persona by ID "${personaId}":`, {
      errorMessage: error.message,
      responseStatus: error.response?.status,
      personaId,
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

    const mappedResponse: TavusConversationDetails = {
      conversationId: response.data.conversation_id,
      conversationName: response.data.conversation_name,
      conversationUrl: response.data.conversation_url,
      callbackUrl: response.data.callback_url,
      status: response.data.status,
      replicaId: response.data.replica_id,
      personaId: response.data.persona_id,
      createdAt: response.data.created_at,
      updatedAt: response.data.updated_at,
    };

    return mappedResponse;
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
      .map((conversation) => ({
        conversationId: conversation.conversation_id,
        conversationName: conversation.conversation_name,
        conversationUrl: conversation.conversation_url,
        callbackUrl: conversation.callback_url,
        status: conversation.status,
        replicaId: conversation.replica_id,
        personaId: conversation.persona_id,
        createdAt: conversation.created_at,
        updatedAt: conversation.updated_at,
      }));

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
