export interface TavusWebhookPayload {
  event_type: TavusWebhookPayloadEventTypesEnum;
  conversation_id: string;
  properties?: TavusWebhookPayloadPropertiesUnionTypes;
  message_type?: string;
  timestamp?: string;
  webhook_url?: string;
}

export type TavusWebhookPayloadPropertiesUnionTypes =
  | SystemShutdownProperties
  | SystemReplicaJoinedProperties
  | ApplicationTranscriptionReadyProperties
  | ApplicationPerceptionAnalysisProperties
  | ApplicationRecordingReadyProperties;

export enum TavusWebhookPayloadEventTypesEnum {
  SYSTEM_ReplicaJoined = "system.replica_joined",
  SYSTEM_ShutDown = "system.shutdown",
  APPLICATION_RecordingReady = "application.recording_ready",
  APPLICATION_TranscriptionReady = "application.transcription_ready",
  APPLICATION_PerceptionAnalysis = "application.perception_analysis",
}

export interface TavusWebhookPayloadBaseProperties {
  replica_id: string;
}

export interface SystemShutdownProperties
  extends TavusWebhookPayloadBaseProperties {
  shutdown_reason:
    | "max_call_duration reached"
    | "participant_left_timeout reached"
    | "participant_absent_timeout reached"
    | "bot_could_not_join_meeting_it_was_probably_ended"
    | "daily_room_has_been_deleted"
    | "exception_encountered_during_conversation_startup"
    | "end_conversation_endpoint_hit"
    | "internal error occurred at step x";
}

export interface SystemReplicaJoinedProperties
  extends TavusWebhookPayloadBaseProperties {
  replica_joined: boolean;
}

export interface ApplicationTranscriptionReadyProperties
  extends TavusWebhookPayloadBaseProperties {
  transcript: TavusWebhookTranscriptEntry[];
}

export interface TavusWebhookTranscriptEntry {
  role: "system" | "assistant" | "user";
  content: string;
}

export interface ApplicationPerceptionAnalysisProperties {
  analysis: string;
}

export interface ApplicationRecordingReadyProperties
  extends TavusWebhookPayloadBaseProperties {
  recording_url?: string;
  recording_s3_bucket_name?: string;
  recording_s3_bucket_region?: string;
  aws_assume_role_arn?: string;
}
