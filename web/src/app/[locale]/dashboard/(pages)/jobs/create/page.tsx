import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardJobPageContent from "../features/dashboardJobPageContent";
import { JobPageMode } from "../store/state";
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
    title: "Create Job - Dashboard | Hirivo",
    description:
      "Create Job: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords: "Hirivo, Dashboard, Jobs, Create",
    openGraph: {
      title: "Create Job - Dashboard | Hirivo",
      description:
        "Create Job: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.jobs.create}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const CreateJobPage = () => {
  return <DashboardJobPageContent mode={JobPageMode.CREATE} />;
};

export default CreateJobPage;
