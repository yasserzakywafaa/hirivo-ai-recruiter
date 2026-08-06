import { Alert, AlertTitle, Box, Button, Typography } from "@mui/material";

import { HighlightOff } from "@mui/icons-material";
import React from "react";
import { useDemoContext } from "../../store/Provider";
import { useTranslations } from "next-intl";

const CandidateNotRelevant = () => {
  const t = useTranslations();
  const {
    store: {
      state: {
        candidateRelevancy: { isRelevant, relevancyReason },
      },
      goToPrevStep,
    },
  } = useDemoContext();

  return (
    <Box sx={{ mt: 2, p: 2 }}>
      <Alert
        sx={{ mb: 3 }}
        severity="warning"
        icon={<HighlightOff fontSize="inherit" />}
      >
        <AlertTitle variant="h5">
          {!isRelevant &&
            t(
              "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.NOT_RELEVANT.ALERT_TITLE"
            )}
        </AlertTitle>

        <Typography variant="body1" component="p" sx={{ mb: 2 }}>
          {relevancyReason}
        </Typography>

        <Typography variant="body2" component="p" sx={{ mb: 2 }}>
          {t(
            "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.NOT_RELEVANT.DESCRIPTION"
          )}
        </Typography>
      </Alert>

      <Typography variant="body2" sx={{ mb: 1, color: "text.secondary" }}>
        {t(
          "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.NOT_RELEVANT.SUBTITLE"
        )}
      </Typography>

      <Button
        sx={{ mb: 3 }}
        variant="outlined"
        color="primary"
        onClick={goToPrevStep}
      >
        {t(
          "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.NOT_RELEVANT.BACK_TO_DETAILS"
        )}
      </Button>
    </Box>
  );
};

export default CandidateNotRelevant;
