import { DashboardEmailIntegrationProvider } from "@/src/components/dashboard/EmailIntegration/store/state";
import END_POINTS from "../../application/shared/endpoints";
import { IntegrationAccountName } from "../../types/types";
import { SupportedLanguages } from "../../types/languages";

export const sendInterviewLinkEmail = async (data: {
  locale: string;
  userId: string;
  companyId?: string;
  candidateEmail: string;
  companyName: string;
  candidateName: string;
  jobTitle: string;
  interviewLanguage: SupportedLanguages;
  interviewLink: string;
  companyWebsite?: string;
  integrationAccountName?: IntegrationAccountName;
  provider?: DashboardEmailIntegrationProvider;
}) => {
  try {
    // Only Gmail is supported for email sending
    if (
      data.provider &&
      data.provider !== DashboardEmailIntegrationProvider.GMAIL
    ) {
      throw new Error("Only Gmail is supported for email sending");
    }

    const endpoint = END_POINTS.GOOGLE.SEND_INTERVIEW_LINK_EMAIL;

    const response = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify({
        locale: data.locale,
        userId: data.userId,
        candidateEmail: data.candidateEmail,
        companyId: data.companyId,
        candidateName: data.candidateName,
        jobTitle: data.jobTitle,
        companyName: data.companyName,
        interviewLanguage: data.interviewLanguage,
        interviewLink: data.interviewLink,
        companyWebsite: data.companyWebsite,
        integrationAccountName: JSON.stringify(data.integrationAccountName),
      }),
      headers: { "Content-Type": "application/json" },
    });

    const responseData = await response.json();

    return responseData;
  } catch (error) {
    console.error("❌ Error sending interview link email:", error);
    throw error;
  }
};
