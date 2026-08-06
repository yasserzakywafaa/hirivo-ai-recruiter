export interface ValidateResult {
  isValid: boolean;
  message?: string;
  statusCode?: number; // Add status code for specific errors
}
