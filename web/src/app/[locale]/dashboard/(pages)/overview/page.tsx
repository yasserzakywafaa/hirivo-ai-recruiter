import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardOverviewPageContent from "./dashboardOverviewPageContent";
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
    title: "Overview - Dashboard | Hirivo",
    description:
      "Overview Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Overview",
    openGraph: {
      title: "Overview - Dashboard | Hirivo",
      description:
        "Overview Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.overview}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const DashboardOverviewPage = () => {
  return <DashboardOverviewPageContent />;
};

export default DashboardOverviewPage;
