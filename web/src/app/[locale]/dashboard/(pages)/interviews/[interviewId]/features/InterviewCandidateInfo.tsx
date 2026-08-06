import { Avatar, Box, Grid, Paper, Typography } from "@mui/material";

import { SessionInterview } from "@/src/lib/types/interview";
import { useTranslations } from "next-intl";

interface InterviewCandidateInfoProps {
  interview: SessionInterview;
}

const InterviewCandidateInfo = (props: InterviewCandidateInfoProps) => {
  const { interview } = props;
  const t = useTranslations();

  return (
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
                {`${interview.candidateInfo.firstName?.[0] ?? ""}`}{" "}
                {`${interview.candidateInfo.lastName?.[0] ?? ""}`}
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
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.CANDIDATE_INFO.RESUME_SUMMARY"
                )}
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
                <Typography
                  variant="body1"
                  sx={{ whiteSpace: "pre-line", overflowX: "hidden" }}
                >
                  {interview.candidateInfo.resumeParsedText
                    ? interview.candidateInfo.resumeParsedText
                    : t(
                        "DASHBOARD.PAGES.INTERVIEW_DETAILS.CANDIDATE_INFO.NO_RESUME_AVAILABLE"
                      )}
                </Typography>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      ) : (
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          {t(
            "DASHBOARD.PAGES.INTERVIEW_DETAILS.CANDIDATE_INFO.INFO_NOT_AVAILABLE"
          )}
        </Typography>
      )}
    </Box>
  );
};

export default InterviewCandidateInfo;
