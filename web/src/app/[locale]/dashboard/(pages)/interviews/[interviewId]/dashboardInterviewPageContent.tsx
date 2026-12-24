"use client";

import { Box, Link, Skeleton, Tab, Tabs, Typography } from "@mui/material";

import InterviewCandidateInfo from "./features/InterviewCandidateInfo";
import InterviewEvaluation from "./features/InterviewEvaluation";
import InterviewJobApplication from "./features/InterviewJobApplication";
import InterviewScreenshots from "./features/InterviewScreenshots";
import { InterviewTabEnum } from "@/src/lib/types/interview";
import InterviewTranscript from "./features/InterviewTranscript";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { getJobById } from "@/src/lib/api/(services)/jobs";
import routes from "@/src/lib/application/routes";
import { useDashboardInterviewContext } from "./store/Provider";
import { useLoadById } from "@/src/lib/hooks/useLoadById";
import { useOpenedPage } from "@/src/lib/hooks/useOpenedPage";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface DashboardInterviewPageContentProps {
  interviewId: string;
}

const DashboardInterviewPageContent = (
  props: DashboardInterviewPageContentProps
) => {
  const { interviewId } = props;
  const t = useTranslations();
  const router = useRouter();

  const tabConfig = [
    {
      label: t("DASHBOARD.PAGES.INTERVIEW_DETAILS.TAB_CONFIG.CANDIDATE"),
      value: InterviewTabEnum.Candidate,
    },
    {
      label: t("DASHBOARD.PAGES.INTERVIEW_DETAILS.TAB_CONFIG.EVALUATION"),
      value: InterviewTabEnum.Evaluation,
    },
    {
      label: t("DASHBOARD.PAGES.INTERVIEW_DETAILS.TAB_CONFIG.TRANSCRIPT"),
      value: InterviewTabEnum.Transcript,
    },
    {
      label: t("DASHBOARD.PAGES.INTERVIEW_DETAILS.TAB_CONFIG.JOB_APPLICATION"),
      value: InterviewTabEnum.JobApplication,
    },
    {
      label: t("DASHBOARD.PAGES.INTERVIEW_DETAILS.TAB_CONFIG.SCREENSHOTS"),
      value: InterviewTabEnum.Screenshots,
    },
  ];

  const {
    store: {
      state: {
        isFetching,
        interview,
        transcript,
        evaluation,
        pageTab,
        jobApplication,
      },
      setPageTab,
    },
    manager: { setUp },
  } = useDashboardInterviewContext();
  const { morph, openedName } = useOpenedPage();
  const status = useLoadById(interviewId, setUp);

  const handleOnTabChange = (event: React.SyntheticEvent, value: any) => {
    setPageTab(value);
  };

  const handleNavigateToJobClick = async (
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();

    if (interview && interview.jobApplicationId && interview.jobId) {
      const job = await getJobById(interview.jobId);

      if (job) {
        router.push(
          routes.dashboard.jobs.jobApplicationById(
            job.slug,
            interview.jobApplicationId
          )
        );
      }
    }
  };

  if (status === "loading") {
    return (
      <Box position="relative" style={morph("card")}>
        <Typography
          variant="h4"
          color="primary"
          gutterBottom
          sx={{ width: "fit-content" }}
          style={morph("title")}
        >
          {openedName ?? <Skeleton width={320} />}
        </Typography>
        <Skeleton variant="rounded" height={48} sx={{ mt: 4 }} />
        <Skeleton variant="rounded" height={300} sx={{ mt: 4 }} />
      </Box>
    );
  }

  if (status === "failed" || !interview) {
    return (
      <Box position="relative">
        <Typography variant="h3" component="h1" color="primary" gutterBottom>
          {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.NOT_FOUND")}
        </Typography>
      </Box>
    );
  }

  return (
    <Box position="relative" style={morph("card")}>
      <Typography
        variant="h4"
        color="primary"
        gutterBottom
        sx={{ width: "fit-content" }}
        style={morph("title")}
      >
        {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.INTERVIEW_WITH_JOB_TITLE", {
          firstName: interview?.candidateInfo.firstName,
        })}
        <Link
          href="#"
          underline="always"
          sx={{ color: "primary.main" }}
          onClick={handleNavigateToJobClick}
        >
          {interview?.jobDetails.jobTitle}
        </Link>
      </Typography>

      {isFetching && <LoaderLogo style={{ position: "absolute" }} />}

      <Box sx={{ borderBottom: 1, borderColor: "divider", mt: 4 }}>
        <Tabs
          value={pageTab}
          onChange={handleOnTabChange}
          aria-label="Interview tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabConfig.map((t) => (
            <Tab
              key={t.value}
              label={t.label}
              value={t.value}
              sx={{ textTransform: "none" }}
            />
          ))}
        </Tabs>
      </Box>

      {/* Candidate Tab Panel */}
      {pageTab === InterviewTabEnum.Candidate && (
        <InterviewCandidateInfo interview={interview} />
      )}

      {/* Evaluation Tab Panel */}
      {pageTab === InterviewTabEnum.Evaluation && (
        <InterviewEvaluation evaluation={evaluation} />
      )}

      {/* Transcript Tab Panel */}
      {pageTab === InterviewTabEnum.Transcript && (
        <InterviewTranscript interview={interview} transcript={transcript} />
      )}

      {/* Job Application Tab Panel */}
      {pageTab === InterviewTabEnum.JobApplication && (
        <InterviewJobApplication jobApplication={jobApplication} />
      )}

      {/* Screenshots Tab Panel */}
      {pageTab === InterviewTabEnum.Screenshots && (
        <InterviewScreenshots
          interviewScreenshotsUrls={
            interview.videoInterview.screenshotsUrls || []
          }
        />
      )}
    </Box>
  );
};

export default DashboardInterviewPageContent;
