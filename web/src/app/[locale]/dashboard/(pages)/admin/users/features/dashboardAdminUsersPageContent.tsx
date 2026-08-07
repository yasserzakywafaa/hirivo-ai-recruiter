"use client";

import { Box, Typography } from "@mui/material";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { getUsersDataGridConfig } from "./dataGridConfig";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardAdminUsersContext } from "../store/Provider";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

const DashboardAdminUsersPageContent = () => {
  const t = useTranslations();
  const {
    store: {
      state: { isFetching, users, paging },
    },
    manager: { setUp, handlePaginationChange },
  } = useDashboardAdminUsersContext();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const config = getUsersDataGridConfig(users);

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    const pageNumber = model.page + 1;
    const pageSize = model.pageSize;
    handlePaginationChange(pageNumber, pageSize);
  };

  useEffect(() => {
    if (!auth.isAuthenticated || !auth.user) {
      return;
    }
    setUp();
  }, [auth.isAuthenticated, auth.user]);

  if (!auth.isAuthenticated || !auth.user) {
    return null;
  }

  return (
    <Box position="relative">
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.ADMIN.USERS.TITLE")}
      </Typography>

      <Box
        sx={{ overflowX: "auto", position: "relative", mt: 4, width: "100%" }}
      >
        <DataGrid
          rows={config.rows}
          columns={config.columns}
          paginationMode="server"
          rowCount={paging.totalCount || 0}
          paginationModel={{
            page: (paging.pageNumber || 1) - 1,
            pageSize: paging.pageSize || 20,
          }}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 20, 50]}
          disableRowSelectionOnClick
          disableAutosize
          disableColumnResize
          loading={isFetching}
          sx={{
            "& .MuiDataGrid-row:nth-of-type(odd)": {
              backgroundColor: "rgba(var(--primary-color-rgb), 0.03)",
            },
          }}
        />
      </Box>
    </Box>
  );
};

export default DashboardAdminUsersPageContent;
