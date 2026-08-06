import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardInterviewsPageContent from "./dashboardInterviewsPageContent";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: string }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Interviews - Dashboard | Hirivo",
    description:
      "Interviews Dashboard: Streamline your hiring process with powerful AI automation and qualify Interviews 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Interviews",
    openGraph: {
      title: "Interviews - Dashboard | Hirivo",
      description:
        "Interviews Dashboard: Streamline your hiring process with powerful AI automation and qualify Interviews 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.interviews}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const DashboardInterviewsPage = () => {
  return <DashboardInterviewsPageContent />;
};

export default DashboardInterviewsPage;
