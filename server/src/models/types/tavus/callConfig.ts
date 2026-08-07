export type ConversationContext = string;
export interface ConversationContextQuestion {
  order: number;
  question: string;
}

export interface CreateConversationRequestPayload {
  conversation_name: string;
  face_id?: string;
  pal_id?: string;
  created_at?: string;
  callback_url: string;
  conversational_context?: string;
  custom_greeting?: string;
  audio_only?: boolean;
  memory_stores?: string[];
  document_ids?: string[];
  document_retrieval_strategy?: string;
  document_tags?: string[];
  test_mode?: boolean;
  meeting_url?: string;
  require_auth?: boolean;
  max_participants?: number;
  policy?: "eu";
  properties: {
    max_call_duration: number; // in seconds
    participant_left_timeout: number; // in seconds
    participant_absent_timeout: number; // in seconds
    enable_recording?: boolean;
    auto_start_recording?: boolean;
    enable_closed_captions?: boolean;
    apply_greenscreen?: boolean;
    language?: string;
    recording_storage?: RecordingStorageConfig;
  };
}

export interface RecordingStorageConfig {
  provider: "s3" | "gcs" | "azure_blob";
  bucket_name?: string;
  bucket_region?: string;
  assume_role_arn?: string;
  external_id?: string;
  project_id?: string;
  workload_identity_provider?: string;
  service_account_email?: string;
  storage_account?: string;
  container?: string;
  tenant_id?: string;
  client_id?: string;
}

export interface TavusFaceCatalog {
  originals: TavusApiFaceDetails[];
  custom: TavusApiFaceDetails[];
}

export interface TavusApiFaceDetails {
  id: string;
  name: string;
  description?: string;
  type: "original" | "custom";
}

export interface TavusPalCatalog {
  originals: TavusApiPalDetails[];
  custom: TavusApiPalDetails[];
}

export interface TavusApiPalLayers {
  perception?: {
    perception_tools?: any[];
    ambient_awareness_queries?: string[];
    perception_model?: string;
    perception_tool_prompt?: string;
    tool_prompt?: string;
  };
  stt?: {
    stt_engine?: string;
    participant_pause_sensitivity?: string;
    participant_interrupt_sensitivity?: string;
    smart_turn_detection?: boolean;
    hotwords?: string;
  };
}

export interface TavusApiPalDetails {
  pal_id: string;
  pal_name?: string;
  description?: string;
  pipeline_mode?: string;
  system_prompt?: string;
  context?: string;
  layers?: TavusApiPalLayers;
  default_face_id: string;
  custom_greeting?: string;
  created_at?: string;
  updated_at?: string;
  type: "original" | "custom";
}

/** Raw conversation shape from Tavus. */
export interface TavusApiConversationDetails {
  conversation_id: string;
  conversation_name: string;
  conversation_url: string;
  callback_url: string;
  status: TavusApiConversationStatusEnum;
  face_id?: string;
  pal_id?: string;
  created_at: string;
  updated_at: string;
  meeting_token?: string;
}

export interface TavusConversationDetailsWithEvaluationStatus
  extends TavusConversationDetails {
  hasEvaluation: boolean;
}

export interface TavusConversationDetails {
  conversationId: string;
  conversationName: string;
  conversationUrl: string;
  callbackUrl: string;
  status: TavusApiConversationStatusEnum;
  faceId: string;
  palId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MappedTavusConversationDetails {
  conversationId: string;
  conversationName: string;
  conversationUrl: string;
  callbackUrl: string;
  status;
  faceId: string;
  palId: string;
  createdAt: string;
  updatedAt: string;
}

export enum TavusApiConversationStatusEnum {
  active = "active",
  ended = "ended",
}
