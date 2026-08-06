"use client";

import {
  Box,
  Card,
  CardContent,
  Paper,
  Typography,
  alpha,
} from "@mui/material";
import { Cancel, CheckCircle, Info } from "@mui/icons-material";

import { Candidate } from "@/src/lib/types/candidate";
import { theme } from "@/src/lib/application/shared/themes";
import { useTranslations } from "next-intl";

interface CandidateRelevancyCardProps {
  candidate: Candidate;
}

const CandidateRelevancyCard = (props: CandidateRelevancyCardProps) => {
  const { candidate } = props;
  const t = useTranslations(
    "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.RELEVANCY"
  );

  if (!candidate.candidateRelevancy) {
    return null;
  }

  const { isRelevant, reason } = candidate.candidateRelevancy;

  return (
    <Card
      sx={{
        mb: 4,
        border: (theme) =>
          `2px solid ${
            isRelevant ? theme.palette.success.main : theme.palette.error.main
          }`,
        background: (theme) =>
          `linear-gradient(135deg, ${alpha(
            isRelevant ? theme.palette.success.main : theme.palette.error.main,
            0.05
          )} 0%, ${alpha(
            isRelevant ? theme.palette.success.main : theme.palette.error.main,
            0.02
          )} 100%)`,
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          {isRelevant ? (
            <CheckCircle
              sx={{
                color: "success.main",
                fontSize: 32,
              }}
            />
          ) : (
            <Cancel
              sx={{
                color: "error.main",
                fontSize: 32,
              }}
            />
          )}
          <Box>
            <Typography variant="h5" fontWeight="bold" color="text.primary">
              {isRelevant ? t("RELEVANT") : t("NOT_RELEVANT")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("AI_ANALYSIS")}
            </Typography>
          </Box>
        </Box>

        <Paper
          variant="outlined"
          sx={{
            p: 3,
            bgcolor: isRelevant
              ? alpha(theme.palette.success.main, 0.05)
              : alpha(theme.palette.error.main, 0.05),
            borderColor: isRelevant ? "success.main" : "error.main",
            borderWidth: 1,
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <Info
              sx={{
                color: isRelevant ? "success.main" : "error.main",
                fontSize: 20,
                mt: 0.2,
              }}
            />
            <Box>
              <Typography
                variant="body1"
                sx={{
                  lineHeight: 1.7,
                  fontWeight: 500,
                  color: "text.primary",
                }}
              >
                {reason}
              </Typography>
            </Box>
          </Box>
        </Paper>
      </CardContent>
    </Card>
  );
};

export default CandidateRelevancyCard;
