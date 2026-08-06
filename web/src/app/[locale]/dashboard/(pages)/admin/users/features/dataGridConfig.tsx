import { Chip } from "@mui/material";
import { Company } from "@/src/lib/types/company";
import DataGridRowActionsMenu from "./dataGridRowActionsMenu";
import { GridColDef } from "@mui/x-data-grid";
import { UserStatusEnum } from "@/src/lib/types/user";
import { UserWithCompanyAndJobsCount } from "../store/state";
import { getUserStatusInfo } from "@/src/lib/utils/userStatusUtils";
import { useTranslations } from "next-intl";

export interface DashboardAdminAllUsersGridResult {
  rows: DashboardAdminAllUsersGridFields[];
  columns: GridColDef<DashboardAdminAllUsersGridFields>[];
}

export interface DashboardAdminAllUsersGridFields {
  id: string;
  fullName: string;
  status: UserStatusEnum;
  email: string;
  createdAt: Date;
  company: Company;
  companyName: string;
  jobsCount: number;
  invitationCode?: string;
}

export const getUsersDataGridConfig = (
  users: UserWithCompanyAndJobsCount[]
): DashboardAdminAllUsersGridResult => {
  const t = useTranslations();

  const rows: DashboardAdminAllUsersGridFields[] = users.map((user, index) => ({
    id: user._id ?? `user-${index}`,
    fullName: `${user.name.givenName} ${user.name.familyName}`,
    status: user.status,
    email: user.email ?? "",
    createdAt: new Date(user.createdAt),
    company: user.company ?? {},
    companyName: user.company?.name ?? "-",
    jobsCount: user.jobsCount,
    invitationCode: user.invitationCode ?? "-",
  }));

  const columns: GridColDef<DashboardAdminAllUsersGridFields>[] = [
    {
      field: "fullName",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.FULL_NAME"),
      flex: 1,
      minWidth: 180,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "status",
      flex: 1,
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.STATUS"),
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",

      renderCell: (params) => {
        const statusInfo = getUserStatusInfo(
          params.row.status as UserStatusEnum,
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
              minWidth: 100,
            }}
          />
        );
      },
    },
    {
      field: "email",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.EMAIL"),
      flex: 1,
      minWidth: 250,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "createdAt",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.CREATED_AT"),
      flex: 1,
      minWidth: 100,
      type: "date",
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "invitationCode",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.INVITATION_CODE"),
      flex: 1,
      editable: false,
      sortable: true,
      resizable: false,
      display: "flex",
      renderCell: (params) => {
        return <pre>{params.row.invitationCode}</pre>;
      },
    },
    {
      field: "companyName",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.COMPANY_NAME"),
      flex: 1,
      minWidth: 200,
      editable: false,
      sortable: true,
      resizable: false,
      display: "text",
    },
    {
      field: "jobsCount",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.COMPANY_JOBS"),
      flex: 1,
      editable: false,
      sortable: true,
      resizable: false,
      align: "center",
      headerAlign: "center",
      display: "text",
    },
    {
      field: "actions",
      align: "right",
      type: "actions",
      headerName: t("DASHBOARD.PAGES.ADMIN.USERS.GRID.ACTIONS"),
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
