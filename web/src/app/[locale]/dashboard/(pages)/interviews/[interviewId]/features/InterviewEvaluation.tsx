import { Box, Divider, Grid, Typography } from "@mui/material";

import { CandidateEvaluation } from "@/src/lib/types/interview";
import { useTranslations } from "next-intl";
import EvaluationGauge from "@/src/components/shared/EvaluationGauge";

interface InterviewEvaluationProps {
  evaluation: CandidateEvaluation | undefined;
}

const InterviewEvaluation = (props: InterviewEvaluationProps) => {
  const { evaluation } = props;
  const t = useTranslations();

  return (
    <Box sx={{ mt: 4, p: 3 }}>
      {evaluation ? (
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography
              variant="h5"
              component="h5"
              color="text.secondary"
              gutterBottom
            >
              {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.OVERALL_SCORE")}
            </Typography>

            <EvaluationGauge score={evaluation.overallScore} label={t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.OVERALL_SCORE"
              )} />
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <Typography
              variant="h5"
              component="h5"
              color="text.secondary"
              gutterBottom
            >
              {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.GENERAL_NOTES")}
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: "pre-line" }}>
              {evaluation.notes}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 2 }} />
          </Grid>

          {[
            {
              label: t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.APPEARANCE"
              ),
              value: evaluation.appearance,
            },
            {
              label: t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.BEHAVIOR_AND_ACTION"
              ),
              value: evaluation.behaviorAndAction,
            },
            {
              label: t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.SCREEN_ACTIVITY"
              ),
              value: evaluation.screenActivity,
            },
            {
              label: t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.EMOTIONAL_STATE"
              ),
              value: evaluation.emotionalState,
            },
          ].map((item) => (
            <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="h5"
                component="h5"
                color="text.secondary"
                gutterBottom
              >
                {item.label}
              </Typography>
              <Typography variant="body1">{item.value}</Typography>
            </Grid>
          ))}

          <Grid size={{ xs: 12, sm: 6 }} sx={{ textAlign: "right", mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {t(
                "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.EVALUATION_DATE",
                { date: new Date(evaluation.createdAt).toLocaleDateString() }
              )}
            </Typography>
          </Grid>
        </Grid>
      ) : (
        <Typography variant="body1" color="text.secondary">
          {t(
            "DASHBOARD.PAGES.INTERVIEW_DETAILS.EVALUATION.EVALUATION_AVAILABLE_SHORTLY"
          )}
        </Typography>
      )}
    </Box>
  );
};

export default InterviewEvaluation;
