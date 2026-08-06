export type ConversationContext = string;
export interface ConversationContextQuestion {
  order: number;
  question: string;
}

export interface CreateConversationRequestPayload {
  conversation_name: string;
  replica_id?: string;
  persona_id?: string;
  created_at?: string;
  callback_url: string;
  conversational_context?: string;
  custom_greeting?: string;
  properties: {
    max_call_duration: number; // in seconds
    participant_left_timeout: number; // in seconds
    participant_absent_timeout: number; // in seconds
    enable_recording?: boolean;
    enable_closed_captions?: boolean;
    apply_greenscreen?: boolean;
    language?: string;
    recording_s3_bucket_name?: string;
    recording_s3_bucket_region?: string;
    aws_assume_role_arn?: string;
  };
}

export interface TavusReplica {
  originals: TavusApiReplicaDetails[];
  custom: TavusApiReplicaDetails[];
}

export interface TavusApiReplicaDetails {
  id: string;
  name: string;
  description?: string;
  type: "original" | "custom";
}

export interface TavusApiPersona {
  originals: TavusApiPersonaDetails[];
  custom: TavusApiPersonaDetails[];
}

export interface TavusApiPersonaLayers {
  perception?: {
    perception_tools?: any[]; // Define more strictly if structure is known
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

export interface TavusApiPersonaDetails {
  persona_id: string;
  persona_name?: string;
  description?: string;
  pipeline_mode?: string;
  system_prompt?: string;
  context?: string;
  layers?: TavusApiPersonaLayers;
  default_replica_id: string;
  custom_greeting?: string;
  created_at?: string;
  updated_at?: string;
  type: "original" | "custom";
}

export interface TavusApiConversationDetails {
  conversation_id: string;
  conversation_name: string;
  conversation_url: string;
  callback_url: string;
  status: TavusAoiConversationStatusEnum;
  replica_id: string;
  persona_id: string;
  created_at: string;
  updated_at: string;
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
  status: TavusAoiConversationStatusEnum;
  replicaId: string;
  personaId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MappedTavusConversationDetails {
  conversationId: string;
  conversationName: string;
  conversationUrl: string;
  callbackUrl: string;
  status;
  replicaId: string;
  personaId: string;
  createdAt: string;
  updatedAt: string;
}

export enum TavusAoiConversationStatusEnum {
  active = "active",
  ended = "ended",
}
