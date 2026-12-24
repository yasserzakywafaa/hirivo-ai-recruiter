import { Job, JobStatus } from "@/src/lib/types/job";

import { Chip } from "@mui/material";
import DataGridRowActionsMenu from "./features/dataGridRowActionsMenu";
import { GridColDef } from "@mui/x-data-grid";
import { getJobStatusInfo } from "@/src/lib/utils/jobStatusUtils";
import { useLocale, useTranslations } from "next-intl";

import { MorphNameLink } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

export interface DashboardJobsGridResult {
  rows: DashboardJobsGridFields[];
  columns: GridColDef<DashboardJobsGridFields>[];
}

export interface DashboardJobsGridFields {
  id: string;
  slug: string;
  /** The job's page, with the locale. */
  path: string;
  title: string;
  applications: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  companyId: string;
  status: JobStatus;
}

/** `onDelete` comes from the list's own store: a company's jobs, or all jobs for an admin. */
export const getJobsDataGridConfig = (
  jobs: Job[],
  onDelete: (jobId: string) => Promise<void>
): DashboardJobsGridResult => {
  const t = useTranslations();
  const locale = useLocale();

  const rows: DashboardJobsGridFields[] = jobs.map((job) => ({
    id: job._id ?? "",
    slug: job.slug,
    path: withLocale(routes.dashboard.jobs.edit(job.slug), locale),
    title: job.jobParams.title,
    applications: job.applications.length,
    createdAt: new Date(job.createdAt),
    updatedAt: new Date(job.updatedAt),
    createdBy: job.createdBy,
    updatedBy: job.updatedBy,
    companyId: job.companyId,
    status: job.status,
  }));

  const columns: GridColDef<DashboardJobsGridFields>[] = [
    {
      field: "title",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.TITLE"),
      flex: 2,
      minWidth: 200,
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
      renderCell: (params) => (
        <MorphNameLink
          to={params.row.path}
          name={params.row.title}
          tabIndex={params.tabIndex}
        />
      ),
    },
    {
      field: "status",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.STATUS"),
      flex: 1,
      editable: false,
      sortable: true,
      resizable: false,
      minWidth: 100,
      display: "flex",
      align: "left",
      renderCell: (params) => {
        const statusInfo = getJobStatusInfo(params.row.status as JobStatus, t);
        return (
          <Chip
            label={statusInfo.label}
            color={statusInfo.color}
            size="small"
            variant="filled"
            sx={{
              fontWeight: "bold",
              fontSize: "0.75rem",
              minWidth: 80,
            }}
          />
        );
      },
    },
    {
      field: "applications",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.APPLICATIONS"),
      flex: 1,
      editable: false,
      sortable: true,
      resizable: false,
      minWidth: 100,
      display: "text",
    },
    {
      field: "createdBy",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.CREATED_BY"),
      flex: 1,
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
    },
    {
      field: "updatedBy",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.UPDATED_BY"),
      flex: 1,
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
    },
    {
      field: "createdAt",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.CREATED_AT"),
      flex: 1,
      minWidth: 180,
      type: "date",
      editable: false,
      sortable: false,
      resizable: false,
      display: "text",
    },
    {
      field: "actions",
      align: "right",
      type: "actions",
      headerName: t("DASHBOARD.PAGES.JOBS.GRID.ACTIONS"),
      headerAlign: "right",
      flex: 1,
      minWidth: 100,
      maxWidth: 150,
      editable: false,
      sortable: false,
      resizable: false,
      renderCell: (params) => (
        <DataGridRowActionsMenu {...params} onDelete={onDelete} />
      ),
    },
  ];

  return { columns, rows };
};
