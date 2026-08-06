export interface Integrations {
  PLATFORM?: IntegrationPLATFORM;
  GMAIL?: GoogleIntegration;
  OUTLOOK?: OutlookIntegration;
}

export interface IntegrationBaseParams {
  isIntegrated: boolean;
  isWebsiteValid: boolean;
  autoPublish: boolean;
}

export enum EmailIntegrationProvider {
  GMAIL = "GMAIL",
  OUTLOOK = "OUTLOOK",
}

export interface IntegrationAccountName {
  givenName: string;
  familyName: string;
}
// Google Integration
export interface GoogleIntegration {
  isConnected: boolean;
  connectedEmail: string;
  accountName: IntegrationAccountName;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  connectedAt: Date;
  lastUsedAt?: Date;
}

// Outlook Integration
export interface OutlookIntegration {
  isConnected: boolean;
  connectedEmail: string;
  accountName: IntegrationAccountName;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  connectedAt: Date;
  lastUsedAt?: Date;
}

// Integration PLATFORM
export interface IntegrationPLATFORM extends IntegrationBaseParams {
  credentials: IntegrationPLATFORMCredentials;
}

export type IntegrationPLATFORMPostStatus = "publish" | "draft";

export interface IntegrationPLATFORMCredentials {
  websiteUrl: string;
  username: string;
  password: string;
}

export interface PublishToPLATFORMPayload {
  credentials: IntegrationPLATFORMCredentials;
  content: PublishToPLATFORMPayloadContent;
}

export interface PublishToPLATFORMPayloadContent {
  title: string;
  content: string;
  status: IntegrationPLATFORMPostStatus;
}

export interface PublishToPLATFORMResponse {
  isPublished: boolean;
  link: string;
  id: string;
  status: string;
  type: IntegrationPLATFORMPostStatus;
}

// Email sending types
export interface SendEmailRequest {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  provider: EmailIntegrationProvider;
}

export interface SendEmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}
