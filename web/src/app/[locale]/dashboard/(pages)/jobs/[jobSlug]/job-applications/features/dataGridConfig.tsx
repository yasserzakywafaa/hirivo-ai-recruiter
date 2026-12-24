"use client";

import { Chip } from "@mui/material";
import { Job, JobApplication, JobApplicationStatus } from "@/src/lib/types/job";

import { Company } from "@/src/lib/types/company";
import DataGridRowActionsMenu from "./dataGridRowActionsMenu";
import { GridColDef } from "@mui/x-data-grid";
import { MorphNameLink } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import OverallScore from "@/src/components/shared/OverallScore";
import { SupportedLanguages } from "@/src/lib/types/languages";
import { getJobApplicationStatusInfo } from "@/src/lib/utils/jobApplicationStatusUtils";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

export interface DashboardJobApplicationsGridResult {
  rows: DashboardJobApplicationsGridFields[];
  columns: GridColDef<DashboardJobApplicationsGridFields>[];
}

export interface DashboardJobApplicationsGridFields {
  id: string;
  /** The application's page, with the locale. */
  path: string;
  candidatePath: string;
  fullName: string;
  phone: string;
  email: string;
  location: string;
  status: JobApplicationStatus;
  resumeScore: number;
  expectedSalary: string;
  currency: string;
  applicationSource: string;
  appliedAt: Date;
  jobSlug: string;
  jobTitle: string;
  candidateId: string;
  companyId: string;
  companySlug: string;
  companyName: string;
  companyWebsite: string;
  interviewId: string;
  interviewScore: number;
  interviewLanguage: SupportedLanguages;
}

export const getJobApplicationsDataGridConfig = (
  jobApplications: JobApplication[],
  job: Job,
  company: Company,
  locale: string,
  t: any
): DashboardJobApplicationsGridResult => {
  const rows: DashboardJobApplicationsGridFields[] = jobApplications.map(
    (jobApplication) => ({
      id: jobApplication._id ?? "",
      path: withLocale(
        routes.dashboard.jobs.jobApplicationById(
          job.slug,
          jobApplication._id ?? ""
        ),
        locale
      ),
      candidatePath: withLocale(
        routes.dashboard.candidates.candidateById(
          jobApplication.candidateId || ""
        ),
        locale
      ),
      fullName: `${jobApplication.firstName} ${jobApplication.lastName}`,
      phone: jobApplication.phone || "",
      email: jobApplication.email || "",
      location: jobApplication.location || "",
      status: jobApplication.status,
      resumeScore: jobApplication.relevancy.score,
      expectedSalary:
        `${jobApplication.currency || ""} ${jobApplication.expectedSalary}` ||
        "",
      currency: jobApplication.currency || "",
      applicationSource: jobApplication.applicationSource || "",
      appliedAt: new Date(jobApplication.appliedAt),
      jobId: job._id,
      jobTitle: job.jobParams.title,
      jobSlug: job.slug,
      candidateId: jobApplication.candidateId || "",
      companySlug: company.slug,
      companyId: company._id,
      companyName: company.name,
      companyWebsite: company.website || "",
      interviewId: jobApplication.interviewId || "",
      interviewScore: jobApplication.interviewScore || 0,
      interviewLanguage:
        job.jobParams.interviewProcess.interviewLanguage ||
        SupportedLanguages.en,
    })
  );

  const columns: GridColDef<DashboardJobApplicationsGridFields>[] = [
    {
      field: "fullName",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.FULL_NAME"),
      flex: 2,
      minWidth: 100,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      renderCell: (params) => (
        <MorphNameLink
          to={params.row.candidatePath}
          name={params.row.fullName}
          tabIndex={params.tabIndex}
        />
      ),
    },
    {
      field: "status",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.STATUS"),
      flex: 1,
      minWidth: 150,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      renderCell: (params) => {
        const statusInfo = getJobApplicationStatusInfo(
          params.row.status as JobApplicationStatus,
          t
        );
        return (
          <Chip
            label={statusInfo.label}
            color={statusInfo.color}
            size="small"
            variant="filled"
            sx={{
              fontWeight: "bold",
              fontSize: "0.75rem",
              minWidth: 120,
            }}
          />
        );
      },
    },
    {
      field: "email",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.EMAIL"),
      flex: 1.5,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "location",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.LOCATION"),
      flex: 1,
      minWidth: 140,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "expectedSalary",
      headerName: t(
        "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.EXPECTED_SALARY"
      ),
      flex: 1,
      minWidth: 150,
      type: "number",
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
      align: "left",
      headerAlign: "left",
    },
    {
      field: "appliedAt",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.APPLIED_AT"),
      flex: 1,
      minWidth: 100,
      type: "date",
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "resumeScore",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.RESUME_SCORE"),
      flex: 1,
      minWidth: 130,
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",
      align: "center",
      headerAlign: "center",
      renderCell: (params) =>
        params.row.resumeScore ? (
          <OverallScore
            overallScore={Math.round(params.row.resumeScore)}
            size={35}
            displayTotalScore={false}
          />
        ) : (
          "-"
        ),
    },
    {
      field: "interviewScore",
      headerName: t(
        "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.INTERVIEW_SCORE"
      ),
      flex: 1,
      minWidth: 130,
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",
      align: "center",
      headerAlign: "center",
      renderCell: (params) =>
        params.row.interviewId && params.row.interviewScore ? (
          <OverallScore
            overallScore={Math.round(params.row.interviewScore)}
            size={35}
            displayTotalScore={false}
          />
        ) : (
          "-"
        ),
    },
    {
      field: "actions",
      align: "right",
      type: "actions",
      headerName: t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.ACTIONS"),
      headerAlign: "right",
      flex: 1,
      minWidth: 100,
      maxWidth: 150,
      editable: false,
      sortable: true,
      resizable: false,
      renderCell: (params) => <DataGridRowActionsMenu {...params} />,
    },
  ];

  return { columns, rows };
};
