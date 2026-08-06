"use client";

import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import VideoInterviewDialog from "./VideoInterviewDialog";
import { useDemoContext } from "../store/Provider";
import { useTranslations } from "next-intl";

const VideoInterview = () => {
  const t = useTranslations();
  const {
    store: {
      state: {
        isVideoDialogOpen,
        candidateInfo,
        interviewId,
        videoInterview: { isStarted, isCompleted, conversation },
      },
      setIsVideoDialogOpen,
      goToNextStep,
    },
    manager: { handleEndConversation },
  } = useDemoContext();

  if (!conversation) return;

  const handleOnAssessmentReportClick = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    event.preventDefault();

    goToNextStep();
  };

  return (
    <Paper
      elevation={3}
      sx={{ p: 3, height: "90%", width: { xs: "88%", sm: "90%" } }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {t("DEMO.COMPONENTS.VIDEO_INTERVIEW.TITLE")}
      </Typography>

      <VideoInterviewDialog
        interviewId={interviewId}
        isOpen={isVideoDialogOpen}
        conversation={conversation}
        candidateInfo={candidateInfo}
        isCompleted={isCompleted}
        setIsVideoDialogOpen={setIsVideoDialogOpen}
        handleEndConversation={handleEndConversation}
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        {isStarted && conversation.status === "active" && (
          <>
            <Box display="flex" justifyContent="center" alignContent="center">
              <CircularProgress size={20} color="inherit" />
              <Typography pl={6}>
                {t("DEMO.COMPONENTS.VIDEO_INTERVIEW.PROCESSING")}
              </Typography>
            </Box>
          </>
        )}

        {isCompleted && conversation.status === "ended" && (
          <>
            <Typography component="h5" variant="h5" gutterBottom>
              {t("DEMO.COMPONENTS.VIDEO_INTERVIEW.INTERVIEW_ENDED_MESSAGE", {
                firstName: candidateInfo.firstName,
              })}
            </Typography>

            <Typography component="h6" variant="h6" gutterBottom>
              {t("DEMO.COMPONENTS.VIDEO_INTERVIEW.EVALUATION_SHORTLY")}
            </Typography>

            <Stack gap={2} direction="row" justifyContent="center">
              <Button
                size="large"
                variant="outlined"
                sx={{ mt: 4 }}
                onClick={handleOnAssessmentReportClick}
              >
                {t("DEMO.COMPONENTS.VIDEO_INTERVIEW.GO_TO_ASSESSMENT_REPORT")}
              </Button>
            </Stack>
          </>
        )}
      </Box>
    </Paper>
  );
};

export default VideoInterview;
