"use client";

import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { Delete, Edit, Link, MoreVert, Visibility } from "@mui/icons-material";

import { DashboardJobsGridFields } from "../dataGridConfig";
import { GridRenderCellParams } from "@mui/x-data-grid";
import { getCompanyById } from "@/src/lib/api/(services)/company";
import routes from "@/src/lib/application/routes";
import { useMorphNavigate } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

interface DataGridRowActionsMenuProps extends GridRenderCellParams {
  onDelete: (jobId: string) => Promise<void>;
}

const DataGridRowActionsMenu = ({
  onDelete,
  ...params
}: DataGridRowActionsMenuProps) => {
  const t = useTranslations();
  const router = useRouter();
  const openPage = useMorphNavigate();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  // const handleOnClickView =
  //   (params: GridRenderCellParams<DashboardJobsGridFields>) => () => {
  //     router.push(`${routes.dashboard.jobs.job(params.row.id)}`, {
  //       scroll: false,
  //     });
  //     handleMenuClose();
  //   };

  const handleOnClickEdit =
    (params: GridRenderCellParams<DashboardJobsGridFields>) => () => {
      openPage(params.row.path, { name: params.row.title });
      handleMenuClose();
    };

  const handleOnClickLink =
    (params: GridRenderCellParams<DashboardJobsGridFields>) => async () => {
      const company = await getCompanyById(params.row.companyId);

      if (!company) return;

      const url = routes.jobs.job(company.slug, params.row.slug);
      window.open(url, "_blank", "noopener,noreferrer");
      handleMenuClose();
    };

  const handleOnClickDelete =
    (params: GridRenderCellParams<DashboardJobsGridFields>) => async () => {
      handleMenuClose();

      try {
        await onDelete(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete job!", { error });
      }
    };

  const handleOnClickApplication =
    (params: GridRenderCellParams<DashboardJobsGridFields>) => () => {
      router.push(routes.dashboard.jobs.jobApplications(params.row.slug), {
        scroll: false,
      });
    };
  return (
    <Box display="flex" justifyContent="flex-end" gap={1}>
      <IconButton
        size="small"
        color="primary"
        sx={{
          borderRadius: "8px",
          border: "1px solid var(--primary-color)",
        }}
        aria-haspopup="true"
        aria-controls={anchorEl ? "row-actions-menu" : undefined}
        aria-expanded={anchorEl ? "true" : undefined}
        onClick={handleToggleMenu}
      >
        <MoreVert />
      </IconButton>

      <Menu
        id="row-actions-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleToggleMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handleOnClickEdit(params)}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.JOBS.GRID.ACTIONS_MENU.EDIT")}
          </Typography>
        </MenuItem>

        <MenuItem onClick={handleOnClickLink(params)}>
          <Link fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.JOBS.GRID.ACTIONS_MENU.JOB_LINK")}
          </Typography>
        </MenuItem>

        <MenuItem onClick={handleOnClickApplication(params)}>
          <Visibility fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.JOBS.GRID.ACTIONS_MENU.APPLICATIONS")}
          </Typography>
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        <MenuItem
          onClick={handleOnClickDelete(params)}
          sx={{ color: "error.main" }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.JOBS.GRID.ACTIONS_MENU.DELETE")}
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default DataGridRowActionsMenu;
