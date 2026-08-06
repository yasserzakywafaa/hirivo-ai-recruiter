import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardCandidatesPageContent from "./features/dashboardCandidatesPageContent";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: string }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Candidates - Dashboard | Hirivo",
    description:
      "Candidates Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Candidates",
    openGraph: {
      title: "Candidates - Dashboard | Hirivo",
      description:
        "Candidates Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.candidates}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const DashboardCandidatesPage = () => {
  return <DashboardCandidatesPageContent />;
};

export default DashboardCandidatesPage;
