"use client";

import { Box, Button, Typography } from "@mui/material";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { Add } from "@mui/icons-material";
import { AlertMinutesConsumed } from "@/src/components/dashboard/AlertMinutesConsumed";
import { CreateCompany } from "@/src/components/dashboard/CreateCompany/CreateCompany";
import { MorphGridRow } from "@/src/components/dashboard/MorphGridRow";
import { checkMinutesConsumption } from "@/src/lib/utils/checkMinutesConsumption";
import { getJobsDataGridConfig } from "../../jobs/dataGridConfig";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardAdminJobsContext } from "./store/Provider";
import { useDashboardCreateCompanyContext } from "@/src/components/dashboard/CreateCompany/store/Provider";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const DashboardAdminJobsPageContent = () => {
  const t = useTranslations();
  const router = useRouter();
  const {
    store: {
      state: { isFetching, jobs, paging },
    },
    manager: { setUp, handlePaginationChange, handleDeleteJob },
  } = useDashboardAdminJobsContext();
  const {
    store: {
      state: { auth, companyAdminUser },
    },
  } = useApplicationContext();
  const {
    store: { toggleCreateCompanyComponent },
  } = useDashboardCreateCompanyContext();

  const config = getJobsDataGridConfig(jobs, handleDeleteJob);
  const userHasCompany = auth.user?.companyId;

  // Check minutes consumption status
  const minutesConsumptionStatus = checkMinutesConsumption(companyAdminUser);

  useEffect(() => {
    if (!auth.isAuthenticated || !auth.user) {
      return;
    }

    if (!userHasCompany) {
      toggleCreateCompanyComponent();
      return;
    }

    setUp();
  }, [auth.isAuthenticated, auth.user, userHasCompany]);

  const handleAddJobButtonClick = () => {
    router.push(routes.dashboard.jobs.create);
  };

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    const pageNumber = model.page + 1;
    const pageSize = model.pageSize;
    handlePaginationChange(pageNumber, pageSize);
  };

  // Don't render the main content until we know the user's company status
  if (!auth.isAuthenticated || !auth.user) {
    return null;
  }

  return (
    <Box position="relative">
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.JOBS.TITLE")}
      </Typography>

      {userHasCompany ? (
        <>
          {minutesConsumptionStatus.hasConsumedLimit ? (
            <AlertMinutesConsumed />
          ) : (
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<Add />}
                onClick={handleAddJobButtonClick}
                disabled={minutesConsumptionStatus.hasConsumedLimit}
              >
                {t("DASHBOARD.PAGES.JOBS.ADD_JOB")}
              </Button>
            </Box>
          )}

          <Box
            sx={{
              overflowX: "auto",
              position: "relative",
              mt: 4,
              width: "100%",
            }}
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
        </>
      ) : (
        <CreateCompany />
      )}
    </Box>
  );
};

export default DashboardAdminJobsPageContent;
