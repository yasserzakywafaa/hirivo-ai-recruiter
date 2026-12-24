"use client";

import {
  Alert,
  Card,
  CardContent,
  Container,
  Grid,
  ThemeProvider,
  Typography,
} from "@mui/material";
import React, { useEffect } from "react";

import { CheckDraw } from "@yasserzakywafaa/client-core/web/motion";
import JobApplicationFormContent from "./features/JobApplicationFormContent";
import JobApplicationSummary from "./features/JobApplicationSummary";
import { JobStatus } from "@/src/lib/types/job";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { createCompanyTheme } from "@/src/lib/utils/createCompanyTheme";
import { useJobApplicationContext } from "./store/Provider";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";

const JobApplicationForm = () => {
  const params = useParams();
  const t = useTranslations("PAGES.COMPANY_JOBS.APPLY_FOR_JOB");
  const {
    store: {
      state: { isLoading, job, company, isJobApplicationSubmitted },
    },
    manager: { handleFetchJobDetails },
  } = useJobApplicationContext();

  const companyTheme = createCompanyTheme(company.mainColor, "light");
  const isJobActive = job?.status === JobStatus.ACTIVE;
  const isJobPaused = job?.status === JobStatus.PAUSED;

  useEffect(() => {
    if (params.jobSlug && params.companySlug) {
      handleFetchJobDetails(
        params.jobSlug as string,
        params.companySlug as string
      );
    }
  }, [params.jobSlug, params.companySlug]);

  if (isLoading) {
    return <LoaderLogo />;
  }

  if (!job || !job._id) {
    return undefined;
  }

  return (
    <ThemeProvider theme={companyTheme}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {isJobApplicationSubmitted && (
          <Alert
            severity="success"
            icon={<CheckDraw />}
            sx={{ mb: 4, gap: 2, width: "100%" }}
          >
            {t("FORM.SUBMIT_SUCCESS_MESSAGE")}
          </Alert>
        )}

        <Grid container spacing={4}>
          {isJobActive && !isJobPaused ? (
            <JobApplicationFormContent
              jobId={job._id}
              companyId={company._id}
            />
          ) : (
            <>
              <Grid size={{ xs: 12, md: 8 }}>
                <Card>
                  <CardContent
                    sx={{
                      p: 3,
                      minHeight: "20vh",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Typography variant="h6" component="h2">
                      {t("PAUSED_STATUS_MESSAGE")}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
          {/* Job Info */}
          <JobApplicationSummary job={job} company={company} />
        </Grid>
      </Container>
    </ThemeProvider>
  );
};

export default JobApplicationForm;
