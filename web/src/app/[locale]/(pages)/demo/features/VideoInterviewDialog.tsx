"use client";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from "@mui/material";
import {
  CandidateInfo,
  VideoInterviewConversation,
} from "@/src/lib/types/interview";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { Close } from "@mui/icons-material";
import VideoCallPlayer from "../../../../../components/shared/VideoCallPlayer/VideoCallPlayer";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { useTranslations } from "next-intl";

interface ViewInterviewDialogProps {
  isOpen: boolean;
  isCompleted: boolean;
  interviewId: string | undefined;
  candidateInfo: CandidateInfo;
  conversation: VideoInterviewConversation;
  handleEndConversation: (conversationId: string) => Promise<void>;
  setIsVideoDialogOpen: (isVideoDialogOpen: boolean) => void;
}

const VideoInterviewDialog = (props: ViewInterviewDialogProps) => {
  const {
    isOpen,
    isCompleted,
    interviewId,
    conversation,
    candidateInfo,
    setIsVideoDialogOpen,
    handleEndConversation,
  } = props;
  const t = useTranslations();

  const handleCloseModal = () => {
    setIsVideoDialogOpen(false);
  };

  const onCloseModal = (
    event: {},
    reason: "backdropClick" | "escapeKeyDown"
  ) => {
    if (reason && reason === "backdropClick") return;

    handleCloseModal();
  };

  const handleEndConversationFromVideoPlayer = async () => {
    await handleEndConversation(conversation.conversationId);
  };

  if (APP_CONSTANTS.IS_LOCAL || APP_CONSTANTS.IS_DEV) {
    console.log("🔍 Video Interview Dialog:>>>", {
      interviewId,
      conversation,
      candidateInfo,
      isCompleted,
      isOpen,
    });
  }

  return (
    <Dialog
      open={isOpen}
      maxWidth="xl"
      scroll="paper"
      fullWidth={true}
      sx={{
        ".MuiPaper-root": {
          height: "90%",
          width: "fit-content",
          borderRadius: `${borderRadius}px`,
          boxShadow: `0 0 70px -10px var(--gray-color)`,
        },
      }}
      onClose={onCloseModal}
    >
      <DialogContent
        sx={{
          padding: 0,
          position: "relative",
          overflowY: "auto",
          borderRadius: `${borderRadius}px`,
        }}
      >
        <Box
          id="video-interview-container"
          height="100%"
          display="flex"
          justifyContent="center"
        >
          {!isCompleted && conversation.status === "active" && (
            <VideoCallPlayer
              key={`video-player-${interviewId}`}
              videoCallUrl={conversation.conversationUrl}
              handleEndConversation={handleEndConversationFromVideoPlayer}
              interviewId={interviewId}
            />
          )}

          {isCompleted && conversation.status === "ended" && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                margin: "auto",
                paddingX: 8,
                height: "auto",
                alignItems: "center",
              }}
            >
              <Typography component="h3" variant="h3" gutterBottom>
                {t(
                  "DEMO.COMPONENTS.VIDEO_INTERVIEW.VIDEO_INTERVIEW_DIALOG.THANK_YOU_MESSAGE",
                  {
                    firstName: candidateInfo.firstName,
                  }
                )}
              </Typography>

              <Typography component="h5" variant="h5" gutterBottom>
                {t(
                  "DEMO.COMPONENTS.VIDEO_INTERVIEW.VIDEO_INTERVIEW_DIALOG.NEXT_STEPS_MESSAGE"
                )}
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>

      {isCompleted && conversation.status === "ended" && (
        <DialogActions>
          <Button
            size="small"
            type="button"
            color="primary"
            aria-label="close"
            variant="contained"
            startIcon={<Close />}
            onClick={handleCloseModal}
          >
            {t(
              "DEMO.COMPONENTS.VIDEO_INTERVIEW.VIDEO_INTERVIEW_DIALOG.ACTIONS.CLOSE"
            )}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default VideoInterviewDialog;
