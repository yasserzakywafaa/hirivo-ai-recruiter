import JobApplicationPageContent from "./features/dashboardJobApplicationPageContent";
import { notFound } from "next/navigation";

const JobApplicationPage = async ({
  params,
}: {
  params: Promise<{ jobApplicationId: string }>;
}) => {
  const { jobApplicationId } = await params;

  if (!jobApplicationId) {
    return notFound();
  }

  return <JobApplicationPageContent jobApplicationId={jobApplicationId} />;
};

export default JobApplicationPage;
