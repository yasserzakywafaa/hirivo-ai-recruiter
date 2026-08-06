"use client";

import { Box, Chip, Stack, Typography } from "@mui/material";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { Job } from "@/src/lib/types/job";
import { JobApplicationFilterType } from "../store/manager";
import { getJobApplicationsDataGridConfig } from "./dataGridConfig";
import { useDashboardJobApplicationsContext } from "../store/Provider";
import { useDashboardMenuContext } from "@/src/components/dashboard/menu/store/Provider";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

const JobApplicationsPageContent = (params: { job: Job }) => {
  const t = useTranslations();
  const {
    store: {
      state: { company },
    },
  } = useDashboardMenuContext();
  const {
    store: {
      state: { isFetching, jobApplications, paging },
    },
    manager: { setUp, handlePaginationChange, handleFilterChange, getFilters },
  } = useDashboardJobApplicationsContext();

  useEffect(() => {
    setUp(params.job);
  }, [params.job]);

  if (!company) {
    return null;
  }

  const config = getJobApplicationsDataGridConfig(
    jobApplications,
    params.job,
    company,
    t
  );

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    const pageNumber = model.page + 1;
    const pageSize = model.pageSize;
    handlePaginationChange(pageNumber, pageSize);
  };

  const handleOnChipClick = (filterType: JobApplicationFilterType) => () => {
    handleFilterChange(filterType);
  };

  const filters = getFilters();

  return (
    <Box position="relative">
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.TITLE")}
      </Typography>

      {/* Filter Chips */}
      <Box sx={{ mb: 3 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            justifyContent: "flex-start",
            alignItems: "flex-start",
            flexWrap: "wrap",
            // overflowX: "auto",
            paddingBottom: 2,
            gap: 1,
            "& > *": { mb: 1 },
          }}
        >
          {filters.map((filter) => (
            <Chip
              key={filter.type}
              label={filter.label}
              variant={filter.isActive ? "filled" : "outlined"}
              color={filter.isActive ? "primary" : "default"}
              onClick={handleOnChipClick(filter.type)}
              sx={{
                fontWeight: filter.isActive ? "bold" : "normal",
                cursor: "pointer",
              }}
            />
          ))}
        </Stack>
      </Box>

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

export default JobApplicationsPageContent;
