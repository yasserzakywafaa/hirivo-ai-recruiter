"use client";

import { Box, Paper, Typography } from "@mui/material";

import CandidateNotRelevant from "./CandidateNotRelevant";
import CandidateRelevantForm from "./CandidateRelevantForm";
import React from "react";
import { useDemoContext } from "../../store/Provider";
import { useTranslations } from "next-intl";

interface CandidateRelevancyProps {
  isFetching: boolean;
}

const CandidateRelevancy = (props: CandidateRelevancyProps) => {
  const t = useTranslations();
  const {
    store: {
      state: {
        candidateRelevancy: { isRelevant },
      },
    },
  } = useDemoContext();

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        height: "90%",
        width: { xs: "88%", sm: "90%" },
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.TITLE")}
      </Typography>

      {isRelevant === true && (
        <CandidateRelevantForm isFetching={props.isFetching} />
      )}

      {isRelevant === false && <CandidateNotRelevant />}

      {isRelevant === undefined && (
        <Box sx={{ my: 2, p: 2, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.DESCRIPTION")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.SUBTITLE")}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default CandidateRelevancy;
