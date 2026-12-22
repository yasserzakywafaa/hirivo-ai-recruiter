import { downloadWithAuth } from "@/src/lib/utils/downloadWithAuth";
import { Avatar, Box, Button, Card, Grid, Typography } from "@mui/material";
import { ChatBubble, FileDownload } from "@mui/icons-material";

import END_POINTS from "@/src/lib/application/shared/endpoints";
import { JobApplication } from "@/src/lib/types/job";
import OverallScore from "@/src/components/shared/OverallScore";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface JobApplicationOverviewProps {
  jobApplication: JobApplication;
}

const JobApplicationOverview = ({
  jobApplication,
}: JobApplicationOverviewProps) => {
  const router = useRouter();
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION"
  );

  const handleOnCandidateClick = () => {
    router.push(
      `${routes.dashboard.candidates.candidateById(jobApplication.candidateId)}`
    );
  };

  const handleOnInterviewDetailsClick = (
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();

    if (jobApplication.interviewId) {
      router.push(routes.dashboard.interviewById(jobApplication.interviewId));
    }
  };

  return (
    <Grid container spacing={2} justifyContent="space-between" width="100%">
      <Grid size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
        <Card
          sx={{
            minHeight: "350px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            alignItems: "center",
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": {
              opacity: 0.7,
              transform: "scale(1.03)",
            },
          }}
          onClick={handleOnCandidateClick}
        >
          <Avatar
            sx={{
              width: 100,
              height: 100,
              bgcolor: "primary.main",
              fontSize: "1.5rem",
              mt: 4,
            }}
          >
            {jobApplication.firstName.charAt(0)}
            {jobApplication.lastName.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h5" textAlign="center" gutterBottom>
              {jobApplication.firstName} {jobApplication.lastName}
            </Typography>
            <Typography
              variant="body1"
              textAlign="center"
              color="text.secondary"
            >
              {jobApplication.email}
            </Typography>
          </Box>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
        <Card
          sx={{
            minHeight: "350px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            alignItems: "center",
          }}
        >
          <Typography variant="h5" color="primary" my={2}>
            {t("RESUME_SCORE")}
          </Typography>
          <OverallScore
            overallScore={Math.round(jobApplication.relevancy.score || 0)}
            size={180}
          />

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 2,
              my: 1,
            }}
          >
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
              onClick={() =>
                downloadWithAuth(
                  END_POINTS.CANDIDATE.DOWNLOAD_RESUME(jobApplication.candidateId),
                  `${jobApplication.firstName}-${jobApplication.lastName}__${jobApplication.resumeOriginalName}`
                ).catch((error) => console.error("❌ Resume download failed", error))
              }
            >
              {t("DOWNLOAD_RESUME")}
            </Button>
          </Box>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
        <Card
          sx={{
            minHeight: "350px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            alignItems: "center",
          }}
        >
          <Typography variant="h5" color="primary">
            {t("INTERVIEW_SCORE")}
          </Typography>
          <OverallScore
            overallScore={Math.round(jobApplication.interviewScore || 0)}
            size={180}
          />

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Button
              href="#"
              component="a"
              variant="outlined"
              sx={{ gap: 2, my: 1 }}
              startIcon={<ChatBubble />}
              disabled={!jobApplication.interviewId}
              onClick={handleOnInterviewDetailsClick}
            >
              {t("INTERVIEW_DETAILS")}
            </Button>
          </Box>
        </Card>
      </Grid>
    </Grid>
  );
};

export default JobApplicationOverview;
