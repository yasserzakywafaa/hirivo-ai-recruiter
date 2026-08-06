import {
  EmailIntegrationProvider,
  IntegrationAccountName,
  SendEmailRequest,
  SendEmailResponse,
} from "../models/types/integrations";

import CONFIG from "../config";
import { SupportedLanguages } from "../utils/languages";
import { User } from "../models/types/user";
import fs from "fs";
import handlebars from "handlebars";
import path from "path";
import { sendEmailViaGoogle } from "./googleService";

// Main email service that routes to appropriate provider
export const sendEmail = async (
  user: User,
  emailRequest: SendEmailRequest
): Promise<SendEmailResponse> => {
  const { provider } = emailRequest;

  switch (provider) {
    case EmailIntegrationProvider.GMAIL:
      return await sendEmailViaGoogle(user, emailRequest);

    case EmailIntegrationProvider.OUTLOOK:
      throw new Error(
        "Microsoft Outlook email sending is no longer supported. Please use Gmail instead."
      );

    default:
      if (user.integrations?.GMAIL?.isConnected) {
        return await sendEmailViaGoogle(user, {
          ...emailRequest,
          provider: EmailIntegrationProvider.GMAIL,
        });
      }

      throw new Error(
        "No email provider connected. Please connect Gmail first."
      );
  }
};

// Send interview link email using template
export const sendInterviewLinkEmail = async (
  user: User,
  interviewData: {
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    companyName: string;
    interviewLink: string;
    companyWebsite?: string;
    integrationAccountName?: IntegrationAccountName;
    interviewLanguage: SupportedLanguages;
    provider?: EmailIntegrationProvider;
  }
): Promise<SendEmailResponse> => {
  try {
    let subject = "";
    const interviewLanguage = interviewData.interviewLanguage;
    // Load and compile template
    const templatePath = path.resolve(
      __dirname,
      `../templates/interviewLinkTemplate/interviewLinkTemplate-${interviewLanguage.toLowerCase()}.hbs`
    );

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template file not found at path: ${templatePath}`);
    }

    const templateSource = fs.readFileSync(templatePath, "utf-8");
    const compiledTemplate = handlebars.compile(templateSource);

    // Fill template with dynamic data
    const htmlBody = compiledTemplate({
      candidateName: interviewData.candidateName,
      jobTitle: interviewData.jobTitle,
      companyName: interviewData.companyName,
      interviewLink: interviewData.interviewLink,
      companyWebsite: interviewData.companyWebsite || CONFIG.APP_URL,
    });

    // Determine provider - use provided provider or auto-select
    let provider: EmailIntegrationProvider =
      interviewData.provider || EmailIntegrationProvider.GMAIL;

    // If provider is specified, validate it's connected
    if (
      provider === EmailIntegrationProvider.GMAIL &&
      !user.integrations?.GMAIL?.isConnected
    ) {
      throw new Error(
        "Gmail is not connected. Please connect Gmail account first."
      );
    }

    // If no provider specified, auto-select based on availability
    if (!interviewData.provider) {
      if (user.integrations?.GMAIL?.isConnected) {
        provider = EmailIntegrationProvider.GMAIL;
      } else {
        throw new Error(
          "No email provider connected. Please connect Gmail first."
        );
      }
    }

    // Get integration account name based on selected provider
    const selectedIntegration = user.integrations?.GMAIL;

    // Use provided integrationAccountName or get from selected provider
    const accountName =
      interviewData.integrationAccountName || selectedIntegration?.accountName;

    // Update subject with correct account name
    const accountFirstName = accountName?.givenName || "";
    const accountLastName = accountName?.familyName || "";

    switch (interviewLanguage) {
      case SupportedLanguages.de:
        subject = `Video-Interview von ${accountFirstName} ${accountLastName} - ${interviewData.jobTitle} bei ${interviewData.companyName}`;
        break;
      case SupportedLanguages.ar:
        subject = `مقابلة فيديو من ${accountFirstName} ${accountLastName} - ${interviewData.jobTitle} في ${interviewData.companyName}`;
        break;
      default:
        subject = `Video Interview from ${accountFirstName} ${accountLastName} - ${interviewData.jobTitle} at ${interviewData.companyName}`;
        break;
    }

    // Create email request
    const emailRequest: SendEmailRequest = {
      to: interviewData.candidateEmail,
      subject,
      html: htmlBody,
      provider,
    };

    // Send email using existing service
    return await sendEmail(user, emailRequest);
  } catch (error) {
    console.error("❌ Failed to send interview link email:", error);

    let errorMessage = "Failed to send interview link email";
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Get available email providers for user
export const getAvailableEmailProviders = (
  user: User
): Array<EmailIntegrationProvider> => {
  const providers: Array<EmailIntegrationProvider> = [];

  if (user.integrations?.GMAIL?.isConnected) {
    providers.push(EmailIntegrationProvider.GMAIL);
  }

  return providers;
};

// Get preferred email provider (first available one)
export const getPreferredEmailProvider = (
  user: User
): EmailIntegrationProvider | null => {
  const providers = getAvailableEmailProviders(user);
  return providers.length > 0 ? providers[0] : null;
};
