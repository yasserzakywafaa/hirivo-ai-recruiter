"use client";

import { Box, Container, Tab, Tabs, Typography } from "@mui/material";
import {
  CandidateEvaluation,
  InterviewTabEnum,
  SessionInterview,
} from "@/src/lib/types/interview";

import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import InterviewEvaluation from "./InterviewEvaluation";
import InterviewTranscript from "./InterviewTranscript";
import React from "react";
import { useTranslations } from "next-intl";

interface InterviewPageContentWrapperProps {
  interview: SessionInterview;
  transcript: ConversationTranscriptEntry[] | null;
  evaluation: CandidateEvaluation | null;
}

const InterviewPageContentWrapper = (
  props: InterviewPageContentWrapperProps,
) => {
  const t = useTranslations();
  const { interview, transcript, evaluation } = props;

  const tabConfig = [
    // {
    // label: t("DEMO.INTERVIEWS.INTERVIEW_DETAILS.TABS.EVALUATION"),
    //   value: InterviewTabEnum.Candidate,
    // },
    {
      label: t("DEMO.INTERVIEWS.INTERVIEW_DETAILS.TABS.EVALUATION"),
      value: InterviewTabEnum.Evaluation,
    },
    {
      label: t("DEMO.INTERVIEWS.INTERVIEW_DETAILS.TABS.TRANSCRIPT"),
      value: InterviewTabEnum.Transcript,
    },
  ];

  const [tab, setTab] = React.useState<InterviewTabEnum>(
    tabConfig[0]?.value ?? InterviewTabEnum.Evaluation,
  );

  return (
    <Container sx={{ my: 8 }}>
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {interview.videoInterview.conversation?.conversationName}
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: "divider", mt: 4 }}>
        <Tabs
          value={tab}
          onChange={(_, newValue) => setTab(newValue)}
          aria-label="Interview tabs"
          scrollButtons="auto"
        >
          {tabConfig.map((t) => (
            <Tab
              key={t.value}
              label={t.label}
              value={t.value}
              sx={{ textTransform: "none" }}
            />
          ))}
        </Tabs>
      </Box>

      {/* Candidate Tab Panel */}
      {/* {tab === InterviewTabEnum.Candidate && (
          <Box sx={{ mt: 4, p: 3 }}>
            {interview.candidateInfo ? (
              <Grid container spacing={4} alignItems="">
                <Grid
                  size={{ xs: 12, md: 3 }}
                  sx={{ textAlign: "center" }}
                  component="div"
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      position: "sticky",
                      top: "6rem",
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 96,
                        height: 96,
                        bgcolor: "primary.main",
                        fontSize: 40,
                        mb: 2,
                      }}
                    >
                      {`${interview.candidateInfo.firstName?.[0] ?? ""}${
                        interview.candidateInfo.lastName?.[0] ?? ""
                      }`}
                    </Avatar>

                    <Typography
                      variant="h5"
                      component="div"
                      color="primary"
                      fontWeight={700}
                    >
                      {interview.candidateInfo.firstName}{" "}
                      {interview.candidateInfo.lastName}
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, md: 9 }} component="div">
                  <Box>
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      gutterBottom
                    >
                      Resume Summary
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
                      <Typography
                        variant="body1"
                        sx={{ whiteSpace: "pre-line", overflowX: "hidden" }}
                      >
                        {interview.candidateInfo.resumeParsedText
                          ? interview.candidateInfo.resumeParsedText
                          : "No resume summary available."}
                      </Typography>
                    </Paper>
                  </Box>
                </Grid>
              </Grid>
            ) : (
              <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
                Candidate info not available for this interview.
              </Typography>
            )}
          </Box>
        )} */}

      {/* Evaluation Tab Panel */}
      {tab === InterviewTabEnum.Evaluation && (
        <InterviewEvaluation evaluation={evaluation} />
      )}

      {/* Transcript Tab Panel */}
      {tab === InterviewTabEnum.Transcript && (
        <InterviewTranscript interview={interview} transcript={transcript} />
      )}
    </Container>
  );
};

export default InterviewPageContentWrapper;
