"use client";

import { Box, Grid, Tab, Tabs, Typography } from "@mui/material";

import JobApplicationCandidateDetails from "./tabs/JobApplicationCandidateDetails";
import JobApplicationDetails from "./tabs/JobApplicationDetails";
import JobApplicationOverview from "./JobApplicationOverview";
import { JobApplicationTabEnum } from "../../store/state";
import JobDetails from "./tabs/JobDetails";
import { getCandidateById } from "@/src/lib/api/(services)/candidates";
import { getJobById } from "@/src/lib/api/(services)/jobs";
import { useDashboardJobApplicationsContext } from "../../store/Provider";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

const JobApplicationPageContent = (params: { jobApplicationId: string }) => {
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION"
  );

  if (!params.jobApplicationId) {
    return null;
  }

  const {
    store: {
      state: {
        job,
        jobApplicationPage: { jobApplication, tab, candidate },
      },
      setIsFetching,
      setJob,
      setCandidate,
      setJobApplication,
      setJobApplicationPageTab,
    },
    manager: { fetchJobApplicationById, updateJobApplicationStatus },
  } = useDashboardJobApplicationsContext();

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

  const setUp = async (jobApplicationId: string) => {
    try {
      setIsFetching(true);
      const jobApplication = await fetchJobApplicationById(jobApplicationId);

      if (jobApplication) {
        setJobApplication(jobApplication);

        try {
          const job = await getJobById(jobApplication.jobId);
          if (job) {
            setJob(job);
          }
        } catch (error) {
          throw error;
        }

        try {
          const candidate = await getCandidateById(jobApplication.candidateId);
          if (candidate) {
            setCandidate(candidate);
          }
        } catch (error) {
          throw error;
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    setUp(params.jobApplicationId);
  }, [params.jobApplicationId]);

  const handleOnTabChange = (_: unknown, newValue: JobApplicationTabEnum) => {
    setJobApplicationPageTab(newValue);
  };

  return (
    <Box position="relative">
      <Typography variant="h4" color="primary" mb={4}>
        {`${t("TITLE")} - ${job?.jobParams.title}`}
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
