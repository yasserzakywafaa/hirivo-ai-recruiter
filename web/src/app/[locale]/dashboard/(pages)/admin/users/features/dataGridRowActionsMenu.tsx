"use client";

import { Block, Delete, MoreVert, VerifiedUser } from "@mui/icons-material";
import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";

import { DashboardAdminAllUsersGridFields } from "./dataGridConfig";
import { GridRenderCellParams } from "@mui/x-data-grid";
import { UserStatusEnum } from "@/src/lib/types/user";
import { useDashboardAdminUsersContext } from "../store/Provider";
import { useState } from "react";
import { useTranslations } from "next-intl";

const DataGridRowActionsMenu = (params: GridRenderCellParams) => {
  const t = useTranslations();
  const {
    manager: { handleBlockUser, handleUnblockUser, handleDeleteUser },
  } = useDashboardAdminUsersContext();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const handleOnClickBlockUser =
    (params: GridRenderCellParams<DashboardAdminAllUsersGridFields>) =>
    async () => {
      console.log("🚀 ~ handleOnClickBlockUser ~ params:", params);
      try {
        await handleBlockUser(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete user!", { error });
      }

      handleMenuClose();
    };

  const handleOnClickUnblockUser =
    (params: GridRenderCellParams<DashboardAdminAllUsersGridFields>) =>
    async () => {
      console.log("🚀 ~ handleOnClickUnblockUser ~ params:", params);
      try {
        await handleUnblockUser(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete user!", { error });
      }

      handleMenuClose();
    };

  const handleOnClickDelete =
    (params: GridRenderCellParams<DashboardAdminAllUsersGridFields>) =>
    async () => {
      try {
        await handleDeleteUser(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete user!", { error });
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
        {params.row.status === UserStatusEnum.active && (
          <MenuItem sx={{ gap: 1 }} onClick={handleOnClickBlockUser(params)}>
            <Block fontSize="small" sx={{ mr: 1, color: "error.main" }} />
            <Typography variant="body2" sx={{ fontSize: "14px" }}>
              {t("DASHBOARD.PAGES.ADMIN.USERS.GRID.ACTIONS_MENU.BLOCK_USER")}
            </Typography>
          </MenuItem>
        )}

        {(params.row.status !== UserStatusEnum.active ||
          params.row.status === UserStatusEnum.blocked) && (
          <MenuItem sx={{ gap: 1 }} onClick={handleOnClickUnblockUser(params)}>
            <VerifiedUser
              fontSize="small"
              sx={{ mr: 1, color: "success.main" }}
            />
            <Typography variant="body2" sx={{ fontSize: "14px" }}>
              {t("DASHBOARD.PAGES.ADMIN.USERS.GRID.ACTIONS_MENU.UNBLOCK_USER")}
            </Typography>
          </MenuItem>
        )}

        <Divider sx={{ my: 1 }} />

        <MenuItem
          onClick={handleOnClickDelete(params)}
          sx={{ color: "error.main", gap: 1 }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("DASHBOARD.PAGES.ADMIN.USERS.GRID.ACTIONS_MENU.DELETE_USER")}
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default DataGridRowActionsMenu;
