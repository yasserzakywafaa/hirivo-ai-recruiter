"use client";

import {
  CandidateEvaluation,
  SessionInterview,
} from "@/src/lib/types/interview";
import { Container, Typography } from "@mui/material";

import { ConversationTranscriptEntry } from "@/src/lib/api/(services)/interviewConversations";
import InterviewPageContentWrapper from "./features/InterviewPageContentWrapper";
import React from "react";
import { useTranslations } from "next-intl";

interface InterviewPageContentProps {
  interview: SessionInterview | null;
  transcript: ConversationTranscriptEntry[] | null;
  evaluation: CandidateEvaluation | null;
}

const InterviewPageContent = (props: InterviewPageContentProps) => {
  const t = useTranslations();
  const { interview, transcript, evaluation } = props;

  if (!interview) {
    return (
      <Container sx={{ my: 8, textAlign: "center" }}>
        <Typography variant="h4" color="text.secondary">
          {t("DEMO.INTERVIEWS.INTERVIEW_NOT_FOUND")}
        </Typography>
      </Container>
    );
  }

  return (
    <InterviewPageContentWrapper
      interview={interview}
      transcript={transcript}
      evaluation={evaluation}
    />
  );
};

export default InterviewPageContent;
