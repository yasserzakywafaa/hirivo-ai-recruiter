import { NextFunction, Request, Response } from "express";

import { ContactFormState } from "../models/types";
import { handleBookDiscoveryCall } from "../services/contact/contactService";

export const bookDiscoveryCall = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  const appUrl = `${request.protocol}://${request.get("host")}`;
  const { name, email, companyName, phoneNumber } =
    request.body as ContactFormState;

  try {
    await handleBookDiscoveryCall({
      name,
      email,
      companyName,
      phoneNumber,
      appUrl,
    });

    response.status(200).send("✅ Emails sent successfully");
  } catch (error: any) {
    response.status(400).json({
      message: `❌ Failed to send email!`,
      errorMessage: error.message,
      errorName: error.name,
    });
  }
};

const ContactController = {
  bookDiscoveryCall,
};

export default ContactController;
