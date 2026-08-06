"use client";

import {
  Box,
  Card,
  CardContent,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import { Cancel, Info, TrendingUp } from "@mui/icons-material";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { ApiResponse } from "@/src/lib/types/types";
import { Candidate } from "@/src/lib/types/candidate";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { JobApplication } from "@/src/lib/types/job";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { useTranslations } from "next-intl";

const JobApplicationNotRelevantPageContent = () => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const t = useTranslations("PAGES.COMPANY_JOBS.NOT_RELEVANT_PAGE");
  const [loading, setLoading] = useState(true);

  const params = useParams();
  const router = useRouter();
  const jobApplicationId = params.jobApplicationId as string;

  useEffect(() => {
    const fetchJobApplication = async () => {
      try {
        setLoading(true);
        const jobApplicationResponse = await fetch(
          END_POINTS.JOB.JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(
            jobApplicationId
          )
        );
        const jobApplicationData: ApiResponse<JobApplication> =
          await jobApplicationResponse.json();
        const candidateId = jobApplicationData.results.candidateId;

        const candidateResponse = await fetch(
          END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(candidateId)
        );
        const candidateData: ApiResponse<Candidate> =
          await candidateResponse.json();

        setCandidate(candidateData.results);
      } catch (error) {
        Notify({
          type: ToastTypes.Error,
          content: "Error fetching job application",
        });
      } finally {
        setLoading(false);
      }
    };

    if (jobApplicationId) {
      fetchJobApplication();
    }
  }, [jobApplicationId, router]);

  if (loading) {
    return <LoaderLogo />;
  }

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Box sx={{ textAlign: "center", mb: 6 }}>
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Cancel
            sx={{
              fontSize: 80,
              color: "error.main",
              mb: 2,
            }}
          />
          <Typography
            variant="h3"
            component="h1"
            fontWeight="bold"
            color="error.main"
            gutterBottom
          >
            {t("TITLE")}
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ maxWidth: 600, mx: "auto" }}
          >
            {t("DESCRIPTION", {
              firstName: candidate?.firstName || "",
              lastName: candidate?.lastName || "",
            })}
          </Typography>
        </Box>

        {/* Main Content Card */}
        <Card
          sx={{
            mb: 4,
            border: (theme) => `2px solid ${theme.palette.error.main}`,
            background: (theme) =>
              `linear-gradient(135deg, ${alpha(
                theme.palette.error.main,
                0.05
              )} 0%, ${alpha(theme.palette.error.main, 0.02)} 100%)`,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 3,
                justifyContent: "center",
              }}
            >
              <Info sx={{ color: "error.main", fontSize: 28 }} />
              <Typography variant="h5" fontWeight="bold" color="text.primary">
                {t("AI_ANALYSIS_RESULTS")}
              </Typography>
            </Box>

            <Paper
              variant="outlined"
              sx={{
                p: 3,
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.05),
                borderColor: "error.main",
                borderWidth: 1,
                borderRadius: 2,
                textAlign: "left",
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  lineHeight: 1.8,
                  fontSize: "1.1rem",
                  color: "text.primary",
                }}
              >
                {candidate?.candidateRelevancy?.reason}
              </Typography>
            </Paper>

            <Divider sx={{ my: 4 }} />

            {/* Improvement Suggestions */}
            <Box sx={{ textAlign: "left" }}>
              <Typography
                variant="h6"
                fontWeight="bold"
                gutterBottom
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <TrendingUp sx={{ color: "primary.main" }} />
                {t("SUGGESTIONS_FOR_FUTURE_APPLICATIONS")}
              </Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("SUGGESTIONS_ITEM_1")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("SUGGESTIONS_ITEM_2")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("SUGGESTIONS_ITEM_3")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("SUGGESTIONS_ITEM_4")}
                </Typography>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* Footer Message */}
        <Paper
          sx={{
            p: 3,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
            border: (theme) =>
              `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            <strong>{t("FOOTER.TITLE")}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("FOOTER.DESCRIPTION")}
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default JobApplicationNotRelevantPageContent;
