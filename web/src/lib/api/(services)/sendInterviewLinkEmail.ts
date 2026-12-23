import { DashboardEmailIntegrationProvider } from "@/src/components/dashboard/EmailIntegration/store/state";
import END_POINTS from "../../application/shared/endpoints";
import axiosInstance from "../axiosInstance";
import { IntegrationAccountName } from "../../types/types";
import { SupportedLanguages } from "../../types/languages";

type InterviewLinkEmail =
  /** A candidate asking for the link to their own application. */
  | { jobApplicationId: string }
  /** The signed-in recruiter sending from their own Gmail. */
  | {
      candidateEmail: string;
      companyName: string;
      candidateName: string;
      jobTitle: string;
      interviewLanguage: SupportedLanguages;
      interviewLink: string;
      companyWebsite?: string;
      integrationAccountName?: IntegrationAccountName;
      provider?: DashboardEmailIntegrationProvider;
    };

export const sendInterviewLinkEmail = async (
  data: InterviewLinkEmail
): Promise<{ message: string; messageId?: string }> => {
  try {
    if ("jobApplicationId" in data) {
      const response = await axiosInstance.post(
        END_POINTS.GOOGLE.SEND_INTERVIEW_LINK_EMAIL,
        { jobApplicationId: data.jobApplicationId }
      );
      return response.data;
    }

    // Only Gmail is supported for email sending
    if (
      data.provider &&
      data.provider !== DashboardEmailIntegrationProvider.GMAIL
    ) {
      throw new Error("Only Gmail is supported for email sending");
    }

    const response = await axiosInstance.post(
      END_POINTS.GOOGLE.SEND_INTERVIEW_LINK_EMAIL,
      {
        candidateEmail: data.candidateEmail,
        candidateName: data.candidateName,
        jobTitle: data.jobTitle,
        companyName: data.companyName,
        interviewLanguage: data.interviewLanguage,
        interviewLink: data.interviewLink,
        companyWebsite: data.companyWebsite,
        integrationAccountName: JSON.stringify(data.integrationAccountName),
      }
    );

    return response.data;
  } catch (error) {
    console.error("❌ Error sending interview link email:", error);
    throw error;
  }
};
