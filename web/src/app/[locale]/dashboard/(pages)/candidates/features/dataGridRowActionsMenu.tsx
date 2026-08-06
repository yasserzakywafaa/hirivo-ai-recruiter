"use client";

import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { Delete, MoreVert, Visibility } from "@mui/icons-material";

import { DashboardCandidatesGridFields } from "./dataGridConfig";
import { GridRenderCellParams } from "@mui/x-data-grid";
import routes from "@/src/lib/application/routes";
import { useDashboardCandidatesContext } from "../store/Provider";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

const DataGridRowActionsMenu = (params: GridRenderCellParams) => {
  const t = useTranslations();
  const router = useRouter();
  const {
    manager: { handleDeleteCandidate },
  } = useDashboardCandidatesContext();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const handleOnClickView =
    (params: GridRenderCellParams<DashboardCandidatesGridFields>) => () => {
      router.push(
        `${routes.dashboard.candidates.candidateById(params.row.id)}`,
        {
          scroll: false,
        }
      );
      handleMenuClose();
    };

  const handleOnClickDelete =
    (params: GridRenderCellParams<DashboardCandidatesGridFields>) =>
    async () => {
      try {
        await handleDeleteCandidate(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete candidate!", { error });
      }

      handleMenuClose();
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
        <MenuItem onClick={handleOnClickView(params)}>
          <Visibility fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.CANDIDATES.GRID.ACTIONS_MENU.VIEW")}
          </Typography>
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        <MenuItem
          onClick={handleOnClickDelete(params)}
          sx={{ color: "error.main" }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.CANDIDATES.GRID.ACTIONS_MENU.DELETE")}
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default DataGridRowActionsMenu;
