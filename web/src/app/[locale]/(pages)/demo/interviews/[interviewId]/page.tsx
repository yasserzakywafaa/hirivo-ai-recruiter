import InterviewPageContent from "./InterviewPageContent";
import { SessionInterviewWithDetails } from "@/src/lib/types/interview";
import { getInterviewWithDetailsById } from "@/src/lib/api/(services)/interviewConversations";

type tParams = Promise<{ interviewId: string }>;

const InterviewPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const interviewId = storedParams.interviewId;

  try {
    const interviewWithDetails: SessionInterviewWithDetails | null =
      await getInterviewWithDetailsById(interviewId);

    if (!interviewWithDetails) {
      return (
        <InterviewPageContent
          interview={null}
          transcript={null}
          evaluation={null}
        />
      );
    }

    return (
      <InterviewPageContent
        interview={interviewWithDetails}
        transcript={interviewWithDetails.transcript}
        evaluation={interviewWithDetails.evaluation}
      />
    );
  } catch (error) {
    console.error("❌ Error fetching interview by Id:", error);
    return null;
  }
};

export default InterviewPage;
