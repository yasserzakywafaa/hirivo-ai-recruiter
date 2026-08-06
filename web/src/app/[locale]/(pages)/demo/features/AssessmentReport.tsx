import { Button, Paper, Stack, Typography } from "@mui/material";
import {
  CandidateEvaluation,
  SessionInterview,
} from "@/src/lib/types/interview";
import {
  ConversationTranscriptEntry,
  getCandidateEvaluationById,
  getConversationTranscriptById,
  getInterviewConversationById,
} from "@/src/lib/api/(services)/interviewConversations";
import { useEffect, useState } from "react";

import InterviewPageContentWrapper from "../interviews/[interviewId]/features/InterviewPageContentWrapper";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { StepLabelEnum } from "../store/state";
import routes from "@/src/lib/application/routes";
import { useDemoContext } from "../store/Provider";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const AssessmentReport = () => {
  const t = useTranslations();
  const router = useRouter();
  const {
    store: {
      state: { stepper, interviewId },
    },
  } = useDemoContext();
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [interview, setInterview] = useState<SessionInterview | null>(null);
  const [transcript, setTranscript] = useState<
    ConversationTranscriptEntry[] | null
  >(null);
  const [evaluation, setEvaluation] = useState<CandidateEvaluation | null>(
    null
  );

  const handleOnAssessmentReportClick = () => {
    router.push(routes.tryDemoInterview(interviewId as string));
  };

  //   useEffect(() => {
  //     if (videoInterview.conversation?.status === "ended") {
  //       const intervalId = setInterval(async () => {
  //         await getInterviewConversationById(
  //           videoInterview.conversation.conversationId
  //         );
  //       }, 10000);

  //       if (videoInterview.isCompleted) {
  //         clearInterval(intervalId);
  //       }

  //       return () => clearInterval(intervalId);
  //     }
  //     setIsFetching(false);
  //   }, [videoInterview.conversation?.status]);

  const setUp = async () => {
    try {
      setIsFetching(true);
      const interviewResponse = await getInterviewConversationById(
        interviewId as string
      );
      setInterview(interviewResponse);

      if (interviewResponse && interviewResponse.transcriptId) {
        const transcriptResponse = await getConversationTranscriptById(
          interviewResponse.transcriptId
        );
        setTranscript(transcriptResponse);
      }

      if (interviewResponse && interviewResponse.evaluationId) {
        const evaluationResponse = await getCandidateEvaluationById(
          interviewResponse.evaluationId
        );
        setEvaluation(evaluationResponse);
      }
    } catch (error) {
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (stepper.activeStepLabel === t(StepLabelEnum.ASSESSMENT_REPORT)) {
      setUp();
    }
  }, [stepper]);

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        gap: 2,
        height: "90%",
        display: "flex",
        position: "relative",
        flexDirection: "column",
        width: { xs: "88%", sm: "90%" },
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {t("DEMO.COMPONENTS.ASSESSMENT_REPORT.TITLE")}
      </Typography>

      {isFetching && (
        <Stack
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          gap={4}
        >
          <Typography variant="body1" component="p" gutterBottom>
            {t("DEMO.COMPONENTS.ASSESSMENT_REPORT.LOADING_TEXT")}
          </Typography>

          <LoaderLogoDots />
        </Stack>
      )}

      {!isFetching && interview && (
        <InterviewPageContentWrapper
          interview={interview}
          transcript={transcript}
          evaluation={evaluation}
        />
      )}

      <Button
        size="large"
        variant="outlined"
        sx={{ mt: 4 }}
        onClick={handleOnAssessmentReportClick}
      >
        {t("DEMO.COMPONENTS.ASSESSMENT_REPORT.GO_TO_ASSESSMENT_REPORT")}
      </Button>
    </Paper>
  );
};

export default AssessmentReport;
