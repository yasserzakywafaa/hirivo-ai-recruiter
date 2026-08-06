import { Box, Card, CardContent, Grid, Stack, Typography } from "@mui/material";
import {
  Business,
  Language,
  LocationOn,
  Money,
  Work,
} from "@mui/icons-material";

import { Company } from "@/src/lib/types/company";
import Image from "next/image";
import { Job } from "@/src/lib/types/job";
import { Languages } from "@/src/lib/types/languages";
import { formatSalary } from "@/src/lib/utils/stringUtils";
import { useTranslations } from "next-intl";

interface JobApplicationSummaryProps {
  job: Job;
  company: Company;
}

const JobApplicationSummary = ({
  job,
  company,
}: JobApplicationSummaryProps) => {
  const t = useTranslations();
  const interviewLanguage = Languages.find((lang) => {
    return lang.value === job.jobParams.interviewProcess.interviewLanguage;
  })?.value;
  const interviewLanguageTranslationKey =
    `DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.OPTIONS.${interviewLanguage?.toUpperCase()}` as any;

  return (
    <Grid size={{ xs: 12, md: 4 }}>
      <Card
        sx={{
          top: "6rem",
          position: "sticky",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          {company.logo && (
            <Box
              sx={{
                mb: 4,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Image
                src={company.logo || ""}
                alt={company.name}
                width={100}
                height={100}
                style={{
                  width: "100%",
                  maxWidth: "50%",
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            </Box>
          )}
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            {job.jobParams.title}
          </Typography>

          <Stack spacing={2} sx={{ mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Business sx={{ fontSize: 20, color: "text.secondary" }} />
              <Typography variant="body2" color="text.secondary">
                {company.name}
              </Typography>
            </Box>

            {job.jobParams.interviewProcess.interviewLanguage && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Language sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.secondary"
                >
                  {t("PAGES.COMPANY_JOBS.APPLY_FOR_JOB.INTERVIEW_LANGUAGE")}:
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.secondary"
                >
                  {t(interviewLanguageTranslationKey)}
                </Typography>
              </Box>
            )}

            {job.jobParams.location && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <LocationOn sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  {job.jobParams.location}
                </Typography>
              </Box>
            )}

            {job.jobParams.type && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Work sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  {job.jobParams.type}
                </Typography>
              </Box>
            )}

            {job.jobParams.salary && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Money sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  {formatSalary(job.jobParams.salary, job.jobParams.currency)}
                </Typography>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default JobApplicationSummary;
