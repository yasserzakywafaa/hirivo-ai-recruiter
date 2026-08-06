import JobApplicationsPageContent from "./features/dashboardJobApplicationsPageContent";
import { getJobBySlug } from "@/src/lib/api/(services)/jobs";
import { notFound } from "next/navigation";

const JobApplicationsPage = async ({
  params,
}: {
  params: Promise<{ jobSlug: string }>;
}) => {
  const { jobSlug } = await params;

  const job = await getJobBySlug(jobSlug);

  if (!job) {
    return notFound();
  }

  return <JobApplicationsPageContent job={job} />;
};

export default JobApplicationsPage;
