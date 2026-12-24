"use client";

import { Alert, Box, Grid, Skeleton, Tab, Tabs, Typography } from "@mui/material";

import JobApplicationCandidateDetails from "./tabs/JobApplicationCandidateDetails";
import JobApplicationDetails from "./tabs/JobApplicationDetails";
import JobApplicationOverview from "./JobApplicationOverview";
import { JobApplicationTabEnum } from "../../store/state";
import JobDetails from "./tabs/JobDetails";
import { useDashboardJobApplicationsContext } from "../../store/Provider";
import { useLoadById } from "@/src/lib/hooks/useLoadById";
import { useOpenedPage } from "@/src/lib/hooks/useOpenedPage";
import { useTranslations } from "next-intl";

const JobApplicationPageContent = (params: { jobApplicationId: string }) => {
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION"
  );

  const {
    store: {
      state: {
        job,
        jobApplicationPage: { jobApplication, tab, candidate },
      },
      setJobApplicationPageTab,
    },
    manager: { fetchJobApplicationPage, updateJobApplicationStatus },
  } = useDashboardJobApplicationsContext();
  const { morph, openedName } = useOpenedPage();
  const status = useLoadById(params.jobApplicationId, fetchJobApplicationPage);

  const tabConfig = [
    {
      label: t("TABS.APPLICATION_DETAILS"),
      value: JobApplicationTabEnum.ApplicationDetails,
    },
    {
      label: t("TABS.JOB_DETAILS"),
      value: JobApplicationTabEnum.JobDetails,
    },
    {
      label: t("TABS.CANDIDATE_DETAILS"),
      value: JobApplicationTabEnum.CandidateDetails,
    },
  ];

  const handleOnTabChange = (_: unknown, newValue: JobApplicationTabEnum) => {
    setJobApplicationPageTab(newValue);
  };

  if (status === "failed") {
    return <Alert severity="error">{t("NOT_FOUND")}</Alert>;
  }

  if (status === "loading") {
    return (
      <Box position="relative" style={morph("card")}>
        <Typography variant="h4" color="primary" mb={4}>
          {openedName ? `${t("TITLE")} - ${openedName}` : t("TITLE")}
        </Typography>
        <Grid container spacing={2}>
          {[0, 1, 2].map((card) => (
            <Grid key={card} size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
              <Skeleton variant="rounded" height={350} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box position="relative" style={morph("card")}>
      <Typography variant="h4" color="primary" mb={4}>
        {job ? `${t("TITLE")} - ${job.jobParams.title}` : t("TITLE")}
      </Typography>

      <Grid container spacing={4}>
        <JobApplicationOverview jobApplication={jobApplication} />

        <Grid
          size={{ xs: 12, sm: 12 }}
          sx={{ borderBottom: 1, borderColor: "divider", mt: 1 }}
        >
          <Tabs
            value={tab}
            aria-label="Job Application tabs"
            variant="scrollable"
            scrollButtons="auto"
            onChange={handleOnTabChange}
          >
            {tabConfig.map((t) => {
              return (
                <Tab
                  key={t.value}
                  label={t.label}
                  value={t.value}
                  sx={{
                    textTransform: "none",
                    width: { xs: "60%", sm: "40%", md: "15%" },
                  }}
                />
              );
            })}
          </Tabs>
        </Grid>

        {tab === JobApplicationTabEnum.ApplicationDetails && (
          <JobApplicationDetails
            jobApplication={jobApplication}
            updateJobApplicationStatus={updateJobApplicationStatus}
          />
        )}

        {tab === JobApplicationTabEnum.JobDetails && job && (
          <JobDetails job={job} />
        )}

        {tab === JobApplicationTabEnum.CandidateDetails && candidate && (
          <JobApplicationCandidateDetails candidate={candidate} />
        )}
      </Grid>
    </Box>
  );
};

export default JobApplicationPageContent;
