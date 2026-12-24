"use client";

import { Box, Typography } from "@mui/material";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { MorphGridRow } from "@/src/components/dashboard/MorphGridRow";
import { getAdminInterviewsDataGridConfig } from "./dataGridConfig";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardAdminInterviewsContext } from "../store/Provider";

const DashboardAdminInterviewsPageContent = () => {
  const t = useTranslations();
  const {
    store: {
      state: { isFetching, interviews, paging },
    },
    manager: { setUp, handlePaginationChange },
  } = useDashboardAdminInterviewsContext();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const config = getAdminInterviewsDataGridConfig(interviews);
  const userHasCompany = auth.user?.companyId;

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    const pageNumber = model.page + 1;
    const pageSize = model.pageSize;
    handlePaginationChange(pageNumber, pageSize);
  };

  useEffect(() => {
    if (auth.user) {
      setUp();
    }
  }, [auth.isAuthenticated, auth.user, userHasCompany]);

  // Don't render the main content until we know the user's company status
  if (!auth.isAuthenticated || !auth.user) {
    return null;
  }

  return (
    <Box position="relative">
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.INTERVIEWS.TITLE")}
      </Typography>

      <Box
        sx={{ overflowX: "auto", position: "relative", mt: 4, width: "100%" }}
      >
        <DataGrid
          rows={config.rows}
          columns={config.columns}
          slots={{ row: MorphGridRow }}
          paginationMode="server"
          rowCount={paging.totalCount || 0}
          paginationModel={{
            page: (paging.pageNumber || 1) - 1,
            pageSize: paging.pageSize || 20,
          }}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 20, 50, 100]}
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

export default DashboardAdminInterviewsPageContent;
