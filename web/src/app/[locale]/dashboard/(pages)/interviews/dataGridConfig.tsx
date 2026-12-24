"use client";

import { Button, Link, Typography } from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import {
  MorphNameLink,
  useMorphNavigate,
} from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { useLocale, useTranslations } from "next-intl";

import { GridInterview } from "./store/state";
import { JobApplication } from "@/src/lib/types/job";
import OverallScore from "@/src/components/shared/OverallScore";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

export interface DashboardInterviewsGridFields {
  id: string;
  /** The interview's page, with the locale. */
  path: string;
  date: Date;
  candidateName: string;
  jobDetails: {
    jobSlug: string;
    jobTitle: string;
    jobDescription: string;
  };
  jobApplication: JobApplication;
  interviewName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  overallScore: number;
}

export interface DashboardInterviewsGridResult {
  rows: DashboardInterviewsGridFields[];
  columns: GridColDef<DashboardInterviewsGridFields>[];
}

export const getInterviewsDataGridConfig = (
  interviews: GridInterview[]
): DashboardInterviewsGridResult => {
  const openPage = useMorphNavigate();
  const locale = useLocale();
  const t = useTranslations();

  const rows: DashboardInterviewsGridFields[] = interviews.map((interview) => {
    return {
      id: interview._id,
      path: withLocale(
        routes.dashboard.interviewById(interview._id),
        locale
      ),
      date: new Date(interview.date),
      candidateName: `${interview.candidateInfo.firstName} ${interview.candidateInfo.lastName}`,
      jobDetails: interview.jobDetails,
      jobApplication: interview.jobApplication,
      interviewName:
        interview.videoInterview.conversation?.conversationName || "",
      startTime: interview.videoInterview.conversation?.startTime
        ? new Date(
            interview.videoInterview.conversation?.startTime || ""
          ).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "-",
      endTime: interview.videoInterview.conversation?.endTime
        ? new Date(
            interview.videoInterview.conversation?.endTime || ""
          ).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "-",
      durationMinutes:
        interview.videoInterview.conversation?.durationMinutes || 0,
      overallScore: interview.evaluationScore || 0,
    };
  });

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: "candidateName",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.CANDIDATE_NAME"),
      editable: false,
      sortable: true,
      minWidth: 180,
      type: "string",
      display: "flex",
      flex: 0.5,
      renderCell: (params) => {
        if (!params.row.jobApplication) {
          return <Typography>{params.row.candidateName}</Typography>;
        } else {
          return (
            <MorphNameLink
              to={withLocale(
                routes.dashboard.candidates.candidateById(
                  params.row.jobApplication.candidateId
                ),
                locale
              )}
              name={params.row.candidateName}
              tabIndex={params.tabIndex}
            />
          );
        }
      },
    },

    {
      field: "jobTitle",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.JOB_TITLE"),
      flex: 2,
      minWidth: 120,
      type: "string",
      display: "flex",
      editable: false,
      sortable: true,
      renderCell: (params) => {
        if (!params.row.jobApplication) {
          return <Typography>{params.row.jobDetails.jobTitle}</Typography>;
        } else {
          return (
            <Link
              href={routes.dashboard.jobs.jobApplicationById(
                params.row.jobDetails.jobSlug,
                params.row.jobApplication._id || ""
              )}
            >
              {params.row.jobDetails.jobTitle}
            </Link>
          );
        }
      },
    },
    // {
    //   field: "interviewName",
    //   headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.INTERVIEW_NAME"),
    //   flex: 3,
    //   minWidth: 200,
    //   editable: false,
    //   sortable: true,
    //   resizable: false,
    //   display: "text",
    // },
    {
      field: "date",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.DATE"),
      editable: false,
      sortable: true,
      minWidth: 100,
      type: "date",
      display: "text",
      flex: 1,
    },
    {
      field: "startTime",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.START_TIME"),
      flex: 1,
      minWidth: 100,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      align: "center",
    },
    {
      field: "endTime",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.END_TIME"),
      flex: 1,
      minWidth: 100,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      align: "center",
    },
    {
      field: "durationMinutes",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.DURATION"),
      flex: 1,
      minWidth: 120,
      editable: false,
      sortable: true,
      resizable: false,
      type: "number",
      headerAlign: "center",
      align: "center",
      display: "text",
    },
    {
      field: "overallScore",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.OVERALL_SCORE"),
      flex: 1,
      minWidth: 120,
      editable: false,
      sortable: true,
      resizable: false,
      align: "center",
      display: "flex",
      renderCell: (params) => {
        return params.row.overallScore ? (
          <OverallScore
            size={30}
            displayTotalScore={false}
            overallScore={Math.round(params.row.overallScore)}
          />
        ) : (
          "-"
        );
      },
    },
    {
      field: "action",
      align: "right",
      type: "actions",
      headerName: t("DASHBOARD.PAGES.INTERVIEWS.GRID.ACTION"),
      headerAlign: "right",
      flex: 1,
      minWidth: 120,
      editable: false,
      sortable: true,
      resizable: false,
      renderCell: (params) => {
        return (
          <Button
            size="small"
            variant="outlined"
            onClick={() =>
              openPage(params.row.path, { name: params.row.candidateName })
            }
          >
            {t("DASHBOARD.PAGES.INTERVIEWS.GRID.VIEW_DETAILS")}
          </Button>
        );
      },
    },
  ];

  return {
    rows,
    columns,
  };
};
