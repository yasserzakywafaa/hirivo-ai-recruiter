import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardInterviewPageContent from "./dashboardInterviewPageContent";
import { Metadata } from "next";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: string; interviewId: string }>;

export const generateMetadata = async ({
  params,
}: {
  params: tParams;
}): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Interview Details - Dashboard | Hirivo",
    description:
      "Interviews Dashboard: Streamline your hiring process with powerful AI automation and qualify Interviews 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Interviews",
    openGraph: {
      title: "Interview Details - Dashboard | Hirivo",
      description:
        "Interviews Dashboard: Streamline your hiring process with powerful AI automation and qualify Interviews 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.interviews}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const DashboardInterviewPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const interviewId = storedParams.interviewId;

  return <DashboardInterviewPageContent interviewId={interviewId} />;
};

export default DashboardInterviewPage;
