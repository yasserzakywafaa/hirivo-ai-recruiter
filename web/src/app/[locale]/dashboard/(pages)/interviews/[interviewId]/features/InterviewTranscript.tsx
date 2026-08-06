import { Box, List, Paper, Typography } from "@mui/material";

import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import { SessionInterview } from "@/src/lib/types/interview";
import { useTranslations } from "next-intl";

interface InterviewTranscriptProps {
  interview: SessionInterview;
  transcript: ConversationTranscriptEntry[] | undefined;
}

const InterviewTranscript = (props: InterviewTranscriptProps) => {
  const t = useTranslations();
  const { transcript, interview } = props;

  if (!transcript) {
    return (
      <Box sx={{ mt: 4, p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          {t(
            "DASHBOARD.PAGES.INTERVIEW_DETAILS.TRANSCRIPT.TRANSCRIPT_NOT_AVAILABLE"
          )}
        </Typography>
      </Box>
    );
  }

  if (transcript && !transcript.length) {
    return (
      <Box sx={{ mt: 4, p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          {t(
            "DASHBOARD.PAGES.INTERVIEW_DETAILS.TRANSCRIPT.NO_MESSAGES_IN_TRANSCRIPT"
          )}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 4, p: 3 }}>
      <List>
        {transcript.slice(1).map((message, index) => (
          // Each message row, aligned left or right
          <Box
            key={index}
            sx={{
              display: "flex",
              justifyContent:
                message.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            {/* The chat bubble itself */}
            <Paper
              elevation={2}
              sx={{
                p: 1.5,
                px: 2,
                my: 1,
                // the "tail" effect:
                borderRadius:
                  message.role === "user"
                    ? "20px 20px 5px 20px"
                    : "20px 20px 20px 5px",
                bgcolor: message.role === "user" ? "primary.main" : "grey.100",
                color:
                  message.role === "user"
                    ? "primary.contrastText"
                    : "text.primary",
                maxWidth: "75%",
                wordWrap: "break-word",
              }}
            >
              <Typography
                variant="caption"
                display="block"
                sx={{ fontWeight: "bold", mb: 0.5, opacity: 0.9 }}
              >
                {message.role === "user"
                  ? `${interview.candidateInfo.firstName}`
                  : t(
                      "DASHBOARD.PAGES.INTERVIEW_DETAILS.TRANSCRIPT.INTERVIEWER"
                    )}
              </Typography>
              <Typography variant="body1">{message.content}</Typography>
            </Paper>
          </Box>
        ))}
      </List>
    </Box>
  );
};

export default InterviewTranscript;
