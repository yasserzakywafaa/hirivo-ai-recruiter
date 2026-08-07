import DashboardJobPageContent from "../../features/dashboardJobPageContent";
import { JobPageMode } from "../../store/state";
import { Metadata } from "next";

type tParams = Promise<{ locale: string; jobSlug: string }>;

export const generateMetadata = async ({
  params,
}: {
  params: tParams;
}): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Job - Dashboard",
    description:
      "Job Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with Hirivo.",
    keywords: "Hirivo, Dashboard, Job",
    openGraph: {
      title: "Job - Dashboard",
      description:
        "Job Dashboard: Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with Hirivo.",
      // url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.jobs.job(jobId)}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

const EditJobPage = async ({ params }: { params: Promise<tParams> }) => {
  const { jobSlug } = await params;
  return <DashboardJobPageContent mode={JobPageMode.EDIT} jobSlug={jobSlug} />;
};

export default EditJobPage;
