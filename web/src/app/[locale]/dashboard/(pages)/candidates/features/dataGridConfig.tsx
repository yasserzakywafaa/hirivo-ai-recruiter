import {
  CandidateStatus,
  CandidateWithJobDetails,
} from "@/src/lib/types/candidate";
import { Job, JobApplication } from "@/src/lib/types/job";

import DataGridRowActionsMenu from "./dataGridRowActionsMenu";
import { GridColDef } from "@mui/x-data-grid";
import Link from "next/link";
import OverallScore from "@/src/components/shared/OverallScore";
import routes from "@/src/lib/application/routes";
import { useLocale, useTranslations } from "next-intl";

import { MorphNameLink } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { withLocale } from "@/src/lib/utils/url";

export interface DashboardCandidatesGridResult {
  rows: DashboardCandidatesGridFields[];
  columns: GridColDef<DashboardCandidatesGridFields>[];
}

export interface DashboardCandidatesGridFields {
  id: string;
  /** The candidate's page, with the locale. */
  path: string;
  fullName: string;
  status: CandidateStatus;
  phone: string;
  email: string;
  createdAt: Date;
  companyId: string;
  companyName: string;
  latestJob: Job;
  latestJobApplication: JobApplication;
  lastName: string;
  firstName: string;
  resumeScore: number | null;
  interviewScore: number | null;
}

export const getCandidatesDataGridConfig = (
  candidatesWithJobDetails: CandidateWithJobDetails[]
): DashboardCandidatesGridResult => {
  const t = useTranslations();
  const locale = useLocale();

  const rows: DashboardCandidatesGridFields[] = candidatesWithJobDetails.map(
    (candidateWithJobDetails, index) => {
      return {
        id: candidateWithJobDetails._id || `candidate-${index}`,
        path: withLocale(
          routes.dashboard.candidates.candidateById(
            candidateWithJobDetails._id || ""
          ),
          locale
        ),
        fullName: `${candidateWithJobDetails.firstName} ${candidateWithJobDetails.lastName}`,
        status: candidateWithJobDetails.status,
        phone: candidateWithJobDetails.phone || "",
        email: candidateWithJobDetails.email || "",
        createdAt: new Date(candidateWithJobDetails.createdAt),
        companyId: candidateWithJobDetails.companyId,
        companyName: "",
        latestJob: candidateWithJobDetails.latestJob ?? null,
        latestJobApplication:
          candidateWithJobDetails.latestJobApplication ?? null,
        lastName: candidateWithJobDetails.lastName,
        firstName: candidateWithJobDetails.firstName,
        resumeScore:
          candidateWithJobDetails.latestJobApplication.relevancy.score ?? 0,
        interviewScore:
          candidateWithJobDetails.latestJobApplication.interviewScore ?? 0,
      };
    }
  );

  const columns: GridColDef<DashboardCandidatesGridFields>[] = [
    {
      field: "fullName",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.FULL_NAME"),
      flex: 1,
      minWidth: 180,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      renderCell: (params) => (
        <MorphNameLink
          to={params.row.path}
          name={params.row.fullName}
          tabIndex={params.tabIndex}
        />
      ),
    },
    {
      field: "email",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.EMAIL"),
      flex: 2,
      minWidth: 200,
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
    },
    {
      field: "createdAt",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.CREATED_AT"),
      flex: 1,
      minWidth: 120,
      type: "date",
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "latestJob.jobParams.title",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.LATEST_APPLICATION"),
      flex: 1,
      minWidth: 200,
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
      renderCell: (params) => (
        <Link
          href={routes.dashboard.jobs.jobApplicationById(
            params.row.latestJob.slug,
            params.row.latestJobApplication._id || ""
          )}
        >
          {params.row.latestJob.jobParams.title}
        </Link>
      ),
    },
    {
      field: "resumeScore",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.LATEST_RESUME_SCORE"),
      flex: 1,
      minWidth: 150,
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",
      align: "center",
      headerAlign: "center",
      renderCell: (params) =>
        params.row.resumeScore ? (
          <OverallScore
            size={35}
            displayTotalScore={false}
            overallScore={params.row.resumeScore}
          />
        ) : (
          "-"
        ),
    },
    {
      field: "interviewScore",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.LATEST_OVERALL_SCORE"),
      flex: 1,
      minWidth: 150,
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",
      align: "center",
      headerAlign: "center",
      renderCell: (params) =>
        params.row.interviewScore ? (
          <OverallScore
            size={35}
            displayTotalScore={false}
            overallScore={params.row.interviewScore}
          />
        ) : (
          "-"
        ),
    },
    {
      field: "actions",
      align: "right",
      type: "actions",
      headerName: t("DASHBOARD.PAGES.CANDIDATES.GRID.ACTIONS"),
      headerAlign: "right",
      flex: 1,
      minWidth: 100,
      maxWidth: 150,
      editable: false,
      sortable: false,
      resizable: false,
      renderCell: (params) => <DataGridRowActionsMenu {...params} />,
    },
  ];

  return { columns, rows };
};
