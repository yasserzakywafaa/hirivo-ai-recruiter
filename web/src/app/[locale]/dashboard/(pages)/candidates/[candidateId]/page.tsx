import DashboardCandidatePageContent from "./features/dashboardCandidatePageContent";

const DashboardCandidatePage = async ({
  params,
}: {
  params: Promise<{ candidateId: string }>;
}) => {
  const { candidateId } = await params;
  return <DashboardCandidatePageContent candidateId={candidateId} />;
};

export default DashboardCandidatePage;
