import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardJobsPageContent from "./dashboardJobsPageContent";
import { Metadata } from "next";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: string }>;

export const generateMetadata = async ({
  params,
}: {
  params: tParams;
}): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Jobs - Dashboard | Hirivo",
    description:
      "Jobs Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Jobs",
    openGraph: {
      title: "Jobs - Dashboard | Hirivo",
      description:
        "Jobs Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.jobs}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const DashboardJobsPage = () => {
  return <DashboardJobsPageContent />;
};

export default DashboardJobsPage;
