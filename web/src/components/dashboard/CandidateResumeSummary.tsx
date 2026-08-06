import {
  Box,
  Card,
  CardContent,
  Paper,
  Typography,
  alpha,
} from "@mui/material";

import { Candidate } from "@/src/lib/types/candidate";
import { Description } from "@mui/icons-material";
import { useTranslations } from "next-intl";

interface CandidateResumeSummaryProps {
  candidate: Candidate;
}

const CandidateResumeSummary = (props: CandidateResumeSummaryProps) => {
  const { candidate } = props;
  const t = useTranslations("DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO");

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
          <Description sx={{ color: "primary.main", fontSize: 24 }} />
          <Typography variant="h6" fontWeight="bold">
            {t("LATEST_RESUME_SUMMARY")}
          </Typography>
        </Box>

        <Paper
          variant="outlined"
          sx={{
            p: 3,
            bgcolor: (theme) => alpha(theme.palette.grey[50], 0.5),
            borderRadius: 2,
            maxHeight: 400,
            overflow: "auto",
          }}
        >
          {candidate.candidateResume.resumeParsedText ? (
            <Typography
              variant="body1"
              sx={{
                whiteSpace: "pre-line",
                lineHeight: 1.7,
                color: "text.primary",
              }}
            >
              {candidate.candidateResume.resumeParsedText}
            </Typography>
          ) : (
            <Typography
              variant="body1"
              sx={{
                whiteSpace: "pre-line",
                lineHeight: 1.7,
                color: "text.primary",
              }}
            >
              {t("NO_RESUME_AVAILABLE")}
            </Typography>
          )}
        </Paper>

        {candidate.candidateResume.resumeOriginalName && (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {t("ORIGINAL_FILE")}
            </Typography>
            <Typography variant="body2" fontWeight="medium">
              {candidate.candidateResume.resumeOriginalName}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default CandidateResumeSummary;
