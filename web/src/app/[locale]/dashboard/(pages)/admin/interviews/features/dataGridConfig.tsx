"use client";

import { Button, Chip, Link, Typography } from "@mui/material";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { GridInterview } from "../../../interviews/store/state";
import { JobApplication } from "@/src/lib/types/job";
import OverallScore from "@/src/components/shared/OverallScore";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export interface DashboardAdminInterviewsGridFields {
  id: string;
  date: Date;
  status: string;
  origin: string;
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

export interface DashboardAdminInterviewsGridResult {
  rows: DashboardAdminInterviewsGridFields[];
  columns: GridColDef<DashboardAdminInterviewsGridFields>[];
}

export const getAdminInterviewsDataGridConfig = (
  interviews: GridInterview[]
): DashboardAdminInterviewsGridResult => {
  const router = useRouter();
  const t = useTranslations("DASHBOARD.PAGES.ADMIN.INTERVIEWS.GRID");

  const rows: DashboardAdminInterviewsGridFields[] = interviews.map(
    (interview) => {
      return {
        id: interview._id,
        date: new Date(interview.date),
        status:
          (interview.videoInterview &&
            interview.videoInterview.conversation?.status) ||
          "",
        origin: interview.jobId ? "JOB" : "DEMO",
        candidateName: `${interview.candidateInfo.firstName} ${interview.candidateInfo.lastName}`,
        jobDetails: interview.jobDetails,
        jobApplication: interview.jobApplication,
        interviewName:
          (interview.videoInterview &&
            interview.videoInterview.conversation?.conversationName) ||
          "",
        startTime:
          interview.videoInterview &&
          interview.videoInterview.conversation?.startTime
            ? new Date(
                interview.videoInterview.conversation?.startTime || ""
              ).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : "-",
        endTime:
          interview.videoInterview &&
          interview.videoInterview.conversation?.endTime
            ? new Date(
                interview.videoInterview.conversation?.endTime || ""
              ).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : "-",
        durationMinutes:
          (interview.videoInterview &&
            interview.videoInterview.conversation?.durationMinutes) ||
          0,
        overallScore: interview.evaluationScore || 0,
      };
    }
  );

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: "candidateName",
      headerName: t("CANDIDATE_NAME"),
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
            <Link
              href={routes.dashboard.candidates.candidateById(
                params.row.jobApplication.candidateId
              )}
            >
              {params.row.candidateName}
            </Link>
          );
        }
      },
    },
    {
      field: "status",
      headerName: t("STATUS"),
      flex: 1,
      minWidth: 100,
      editable: false,
      sortable: true,
      display: "flex",
      renderCell: (params) => {
        return (
          <Chip
            label={
              params.row.status === "active"
                ? t("SUB_TEXT.ACTIVE")
                : t("SUB_TEXT.ENDED")
            }
            color={params.row.status === "active" ? "success" : "secondary"}
            size="small"
            variant={params.row.status === "active" ? "filled" : "filled"}
            sx={{
              fontSize: "0.75rem",
              minWidth: 80,
            }}
          />
        );
      },
    },
    {
      field: "jobTitle",
      headerName: t("JOB_TITLE"),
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
    {
      field: "origin",
      headerName: t("ORIGIN"),
      flex: 2,
      minWidth: 100,
      editable: false,
      sortable: true,
      display: "text",
      renderCell: (params) => {
        return (
          <Chip
            label={
              params.row.origin === "DEMO"
                ? t("SUB_TEXT.DEMO")
                : t("SUB_TEXT.JOB")
            }
            color={params.row.origin === "DEMO" ? "info" : "primary"}
            size="small"
            variant={params.row.origin === "DEMO" ? "outlined" : "filled"}
            sx={{
              fontSize: "0.75rem",
              minWidth: 100,
            }}
          />
        );
      },
    },
    {
      field: "date",
      headerName: t("DATE"),
      editable: false,
      sortable: true,
      minWidth: 100,
      type: "date",
      display: "text",
      flex: 1,
    },
    {
      field: "startTime",
      headerName: t("START_TIME"),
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
      headerName: t("END_TIME"),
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
      headerName: t("DURATION"),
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
      headerName: t("OVERALL_SCORE"),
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
      headerName: t("ACTION"),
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
            onClick={handleDataGridRowActionButtonClick(params, router)}
          >
            {t("VIEW_DETAILS")}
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

export const handleDataGridRowActionButtonClick =
  (
    params: GridRenderCellParams<DashboardAdminInterviewsGridFields>,
    router: AppRouterInstance
  ) =>
  () => {
    router.push(routes.dashboard.interviewById(params.row.id), {
      scroll: false,
    });
  };
