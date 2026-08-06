import { NextFunction, Request, Response } from "express";
import {
  getAvailableEmailProviders,
  getPreferredEmailProvider,
  sendEmail,
} from "../services/emailService";

import { SendEmailRequest } from "../models/types/integrations";

// Send email using the unified email service
export const sendEmailUnified = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const user = request.user!;
    const emailRequest: SendEmailRequest = request.body;

    // Validate request
    if (!emailRequest.to || !emailRequest.subject) {
      return response.status(400).json({
        message: "Email recipient and subject are required",
      });
    }

    if (!emailRequest.text && !emailRequest.html) {
      return response.status(400).json({
        message: "Email content (text or html) is required",
      });
    }

    // Auto-detect provider if not specified
    if (!emailRequest.provider) {
      const preferredProvider = getPreferredEmailProvider(user);
      if (!preferredProvider) {
        return response.status(400).json({
          message:
            "No email provider connected. Please connect Gmail or Outlook first.",
        });
      }
      emailRequest.provider = preferredProvider;
    }

    const result = await sendEmail(user, emailRequest);

    if (result.success) {
      console.log("✅ Email sent successfully for user:", user._id.toString());
      response.status(200).json({
        message: "Email sent successfully",
        messageId: result.messageId,
        provider: emailRequest.provider,
      });
    } else {
      console.error("❌ Failed to send email:", result.error);
      response.status(500).json({
        message: "Failed to send email",
        error: result.error,
      });
    }
    return;
  } catch (error: any) {
    console.error("❌ Failed to send email:", {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      message: "Failed to send email",
      error: error.message,
    });
    return;
  }
};

// Get available email providers for the user
export const getEmailProviders = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const user = request.user!;
    const availableProviders = getAvailableEmailProviders(user);
    const preferredProvider = getPreferredEmailProvider(user);

    response.status(200).json({
      availableProviders,
      preferredProvider,
      hasAnyProvider: availableProviders.length > 0,
    });
  } catch (error: any) {
    console.error("❌ Failed to get email providers:", {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      message: "Failed to get email providers",
      error: error.message,
    });
  }
};

const EmailController = {
  sendEmailUnified,
  getEmailProviders,
};

export default EmailController;
