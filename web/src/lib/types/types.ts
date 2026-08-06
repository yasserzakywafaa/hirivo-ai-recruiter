export interface ApiRequestParams {
  filters?: string;
  pageSize?: number;
  pageNumber?: number;
}

export interface ApiResponse<TResult> {
  results: TResult;
}

export interface ApiResponseWithPaging<TResult> {
  results: TResult;
  paging: PagingInfo;
}

export interface PagingInfo {
  pageNumber: number;
  pageSize: number;
  totalCount?: number;
  totalPagesCount?: number;
}

export interface UserName {
  givenName: string;
  familyName: string;
}

export type AuthType = "register" | "login";

export interface BasicParam {
  name: string;
  value: string;
  description?: string;
  customValue?: string;
}

export interface Integrations {
  GMAIL?: GoogleIntegration;
  OUTLOOK?: OutlookIntegration;
}

export enum IntegrationsEnum {
  GMAIL = "GMAIL",
  OUTLOOK = "OUTLOOK",
}

export interface IntegrationBaseParams {
  isIntegrated: boolean;
  isWebsiteValid: boolean;
  autoPublish: boolean;
}

export interface IntegrationAccountName {
  givenName: string;
  familyName: string;
}

// Google Integration
export interface GoogleIntegration {
  name: IntegrationsEnum.GMAIL;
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
  name: IntegrationsEnum.OUTLOOK;
  isConnected: boolean;
  connectedEmail: string;
  accountName: IntegrationAccountName;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  connectedAt: Date;
  lastUsedAt?: Date;
}
