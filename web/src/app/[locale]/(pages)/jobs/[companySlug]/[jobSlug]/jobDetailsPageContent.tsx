"use client";

import {
  AccessTime,
  Business,
  Language,
  LocationOn,
  Work,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { Job, JobStatus } from "@/src/lib/types/job";
import { useLocale, useTranslations } from "next-intl";

import { Alert } from "@mui/material";
import { Company } from "@/src/lib/types/company";
import Image from "next/image";
import { Languages } from "@/src/lib/types/languages";
import { ThemeProvider } from "@mui/material/styles";
import { createCompanyTheme } from "@/src/lib/utils/createCompanyTheme";
import { formatSalary } from "@/src/lib/utils/stringUtils";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";
import { withLocale } from "@/src/lib/utils/url";

interface JobDetailsPageContentProps {
  job: Job;
  company: Company;
  companySlug: string;
}

const JobDetailsPageContent = ({
  job,
  company,
  companySlug,
}: JobDetailsPageContentProps) => {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations();
  const companyTheme = createCompanyTheme(company.mainColor, "light");
  const interviewLanguage = Languages.find((lang) => {
    return lang.value === job.jobParams.interviewProcess.interviewLanguage;
  })?.value;
  const interviewLanguageTranslationKey =
    `DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.OPTIONS.${interviewLanguage?.toUpperCase()}` as any;

  const handleApplyClick = () => {
    router.push(routes.jobs.apply(companySlug, job.slug));
  };

  return (
    <ThemeProvider theme={companyTheme}>
      <Container
        maxWidth="xl"
        sx={{
          py: 4,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 8, md: 8 }}>
            {/* Header Section */}

            {company.logo && (
              <Box
                sx={{
                  mb: 4,
                  display: { xs: "flex", sm: "none", md: "none" },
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
                    maxWidth: "30%",
                    height: "auto",
                    objectFit: "contain",
                  }}
                />
              </Box>
            )}

            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontWeight: "bold",
                  mb: 2,
                  color: "text.primary",
                }}
              >
                {job.jobParams.title}
              </Typography>

              <Typography
                variant="h6"
                component="a"
                href={withLocale(routes.jobs.companyJobs(company.slug), locale)}
                target="_blank"
                sx={{
                  color: "primary.main",
                  fontWeight: "medium",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Business color="action" sx={{ mr: 1 }} />
                {company.name}
              </Typography>

              <Stack direction="row" spacing={1} sx={{ my: 3 }}>
                {job.jobParams.interviewProcess.interviewLanguage && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Language color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {t("PAGES.COMPANY_JOBS.APPLY_FOR_JOB.INTERVIEW_LANGUAGE")}
                      :
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      color="text.secondary"
                    >
                      {t(interviewLanguageTranslationKey)}
                    </Typography>
                  </Box>
                )}
              </Stack>

              {/* Job Meta Information */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                sx={{ my: 3 }}
              >
                {job.jobParams.location && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <LocationOn color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {job.jobParams.location}
                    </Typography>
                  </Box>
                )}

                {job.jobParams.type && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Work color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {job.jobParams.type}
                    </Typography>
                  </Box>
                )}

                {job.jobParams.seniority && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <AccessTime color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {job.jobParams.seniority}
                    </Typography>
                  </Box>
                )}

                {job.jobParams.salary && (
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Typography variant="body1" color="text.secondary">
                      {formatSalary(
                        job.jobParams.salary,
                        job.jobParams.currency
                      )}
                    </Typography>
                  </Box>
                )}
              </Stack>

              {(job.jobParams.urgency || job.jobParams.timezone) && (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ mb: 4, flexWrap: "wrap", gap: 1 }}
                >
                  {/* Tags */}
                  {job.jobParams.urgency && (
                    <Chip
                      label={job.jobParams.urgency}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />
                  )}

                  {job.jobParams.timezone && (
                    <Chip
                      label={job.jobParams.timezone}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />
                  )}
                </Stack>
              )}

              <Box sx={{ maxWidth: "350px" }}>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    mt: 3,
                    borderRadius: 2,
                    textTransform: "none",
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: "medium",
                  }}
                  disabled={job.status === JobStatus.PAUSED}
                  onClick={handleApplyClick}
                >
                  {t("PAGES.COMPANY_JOBS.JOB_DETAILS.APPLY")}
                </Button>

                {job.status === JobStatus.PAUSED && (
                  <Alert severity="warning" sx={{ gap: 1 }}>
                    {t("PAGES.COMPANY_JOBS.JOB_DETAILS.PAUSED_STATUS_MESSAGE")}
                  </Alert>
                )}
              </Box>
            </Box>

            {/* Main Content */}
            <Box sx={{ mb: 4, width: "100%" }}>
              {/* About the Company */}
              <Card sx={{ mb: 4, boxShadow: 1 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      fontWeight: "bold",
                      mb: 2,
                      color: "text.primary",
                    }}
                  >
                    {t("PAGES.COMPANY_JOBS.JOB_DETAILS.ABOUT_COMPANY", {
                      companyName: company.name,
                    })}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.7,
                      color: "text.secondary",
                    }}
                  >
                    {company.description}
                  </Typography>
                </CardContent>
              </Card>

              {/* About the Role */}
              <Card sx={{ mb: 4, boxShadow: 1 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      fontWeight: "bold",
                      mb: 2,
                      color: "text.primary",
                    }}
                  >
                    {t("PAGES.COMPANY_JOBS.JOB_DETAILS.ABOUT_ROLE")}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.7,
                      color: "text.secondary",
                      whiteSpace: "pre-line",
                      wordBreak: "break-all",
                    }}
                  >
                    {job.jobParams.description}
                  </Typography>
                </CardContent>
              </Card>

              {/* Requirements */}
              {job.jobParams.requirements && (
                <Card sx={{ mb: 4, boxShadow: 1 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h5"
                      component="h3"
                      sx={{
                        fontWeight: "bold",
                        mb: 2,
                        color: "text.primary",
                      }}
                    >
                      {t("PAGES.COMPANY_JOBS.JOB_DETAILS.REQUIREMENTS")}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.7,
                        color: "text.secondary",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {job.jobParams.requirements}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {/* Benefits */}
              {job.jobParams.benefits && (
                <Card sx={{ mb: 4, boxShadow: 1 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h5"
                      component="h3"
                      sx={{
                        fontWeight: "bold",
                        mb: 2,
                        color: "text.primary",
                      }}
                    >
                      {t("PAGES.COMPANY_JOBS.JOB_DETAILS.BENEFITS")}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.7,
                        color: "text.secondary",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {job.jobParams.benefits}
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, sm: 4, md: 4 }}>
            {company.logo && (
              <Box
                sx={{
                  mb: 4,
                  display: { xs: "none", sm: "flex", md: "flex" },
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

            <Card sx={{ position: "sticky", top: "5.5rem", boxShadow: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography
                  variant="h6"
                  component="h3"
                  sx={{
                    fontWeight: "bold",
                    mb: 3,
                    color: "text.primary",
                  }}
                >
                  {t("PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.TITLE")}
                </Typography>

                <Stack spacing={2.5}>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      {t("PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.POSITION")}
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {job.jobParams.title}
                    </Typography>
                  </Box>

                  {job.jobParams.interviewProcess.interviewLanguage && (
                    <>
                      <Divider />

                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.APPLY_FOR_JOB.INTERVIEW_LANGUAGE"
                          )}
                        </Typography>

                        <Typography variant="body1" fontWeight="medium">
                          {t(interviewLanguageTranslationKey as any)}
                        </Typography>
                      </Box>
                    </>
                  )}

                  {job.jobParams.location && (
                    <>
                      <Divider />

                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.LOCATION"
                          )}
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {job.jobParams.location}
                        </Typography>
                      </Box>
                    </>
                  )}

                  {job.jobParams.type && (
                    <>
                      <Divider />

                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.JOB_TYPE"
                          )}
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {job.jobParams.type}
                        </Typography>
                      </Box>
                    </>
                  )}

                  {job.jobParams.seniority && (
                    <>
                      <Divider />

                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.EXPERIENCE_LEVEL"
                          )}
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {job.jobParams.seniority}
                        </Typography>
                      </Box>
                    </>
                  )}

                  {job.jobParams.salary && (
                    <>
                      <Divider />
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.SALARY"
                          )}
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {formatSalary(
                            job.jobParams.salary,
                            job.jobParams.currency
                          )}
                        </Typography>
                      </Box>
                    </>
                  )}

                  {job.jobParams.industry && (
                    <>
                      <Divider />
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {t(
                            "PAGES.COMPANY_JOBS.JOB_DETAILS.JOB_SUMMARY.INDUSTRY"
                          )}
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {job.jobParams.industry}
                        </Typography>
                      </Box>
                    </>
                  )}
                </Stack>

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    mt: 3,
                    borderRadius: 2,
                    textTransform: "none",
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: "medium",
                  }}
                  disabled={job.status === JobStatus.PAUSED}
                  onClick={handleApplyClick}
                >
                  {t("PAGES.COMPANY_JOBS.JOB_DETAILS.APPLY")}
                </Button>

                {job.status === JobStatus.PAUSED && (
                  <Alert severity="warning" sx={{ gap: 1 }}>
                    {t("PAGES.COMPANY_JOBS.JOB_DETAILS.PAUSED_STATUS_MESSAGE")}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
};

export default JobDetailsPageContent;
