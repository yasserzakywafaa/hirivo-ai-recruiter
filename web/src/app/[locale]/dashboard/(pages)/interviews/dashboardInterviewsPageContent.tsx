"use client";

import * as React from "react";

import { Box, Typography } from "@mui/material";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { CreateCompany } from "@/src/components/dashboard/CreateCompany/CreateCompany";
import { MorphGridRow } from "@/src/components/dashboard/MorphGridRow";
import { getInterviewsDataGridConfig } from "./dataGridConfig";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardCreateCompanyContext } from "@/src/components/dashboard/CreateCompany/store/Provider";
import { useDashboardInterviewsContext } from "./store/Provider";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

const DashboardInterviewsPageContent = () => {
  const t = useTranslations();
  const {
    store: {
      state: { isFetching, interviews, paging },
    },
    manager: { setUp, handlePaginationChange },
  } = useDashboardInterviewsContext();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const {
    store: { toggleCreateCompanyComponent },
  } = useDashboardCreateCompanyContext();

  const config = getInterviewsDataGridConfig(interviews);
  const userHasCompany = auth.user?.companyId;

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    const pageNumber = model.page + 1;
    const pageSize = model.pageSize;
    handlePaginationChange(pageNumber, pageSize);
  };

  const handleCompanyCreated = () => {
    // Refresh the page data after company creation
    setUp();
  };

  useEffect(() => {
    // Show create company component if user doesn't have a company
    if (auth.isAuthenticated && auth.user && !userHasCompany) {
      toggleCreateCompanyComponent();
    } else {
      if (auth.user) {
        setUp();
      }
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

      {userHasCompany ? (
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
      ) : (
        <CreateCompany onCompanyCreated={handleCompanyCreated} />
      )}
    </Box>
  );
};

export default DashboardInterviewsPageContent;
