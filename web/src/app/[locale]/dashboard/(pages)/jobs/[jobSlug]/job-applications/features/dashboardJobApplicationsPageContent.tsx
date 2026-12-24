"use client";

import { Avatar, Box, Chip, Stack, Tooltip, Typography } from "@mui/material";
import {
  AnimatedNumber,
  AvatarStack,
} from "@yasserzakywafaa/client-core/web/motion";
import { DataGrid, GridPaginationModel } from "@mui/x-data-grid";

import { Job } from "@/src/lib/types/job";
import { JobApplicationFilterType } from "../store/manager";
import { MorphGridRow } from "@/src/components/dashboard/MorphGridRow";
import { getJobApplicationsDataGridConfig } from "./dataGridConfig";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardJobApplicationsContext } from "../store/Provider";
import { useDashboardMenuContext } from "@/src/components/dashboard/menu/store/Provider";
import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";

const AVATAR_SIZE = 36;
const MAX_AVATARS = 6;

const JobApplicationsPageContent = (params: { job: Job }) => {
  const t = useTranslations();
  const locale = useLocale();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const {
    store: {
      state: { company },
    },
  } = useDashboardMenuContext();
  const {
    store: {
      state: { isFetching, job, jobApplications, paging },
    },
    manager: { setUp, handlePaginationChange, handleFilterChange, getFilters },
  } = useDashboardJobApplicationsContext();

  useEffect(() => {
    setUp(params.job);
    // The login may only be known after the first render.
  }, [params.job, auth.user?._id]);

  if (!company) {
    return null;
  }

  // The store may still hold another job's applications.
  const isThisJob = job?._id === params.job._id;
  const applicants = isThisJob ? jobApplications.slice(0, MAX_AVATARS) : [];

  const config = getJobApplicationsDataGridConfig(
    isThisJob ? jobApplications : [],
    params.job,
    company,
    locale,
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

      {applicants.length > 0 && (
        <Stack direction="row" alignItems="center" gap={2} mb={3}>
          <Typography variant="h5" component="p">
            <AnimatedNumber value={paging.totalCount || 0} animateOnMount />
          </Typography>
          <AvatarStack
            label={t("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.APPLICANTS")}
            size={AVATAR_SIZE}
          >
            {applicants.map((applicant) => {
              const name = `${applicant.firstName} ${applicant.lastName}`;
              return (
                <Tooltip key={applicant._id} title={name}>
                  <Avatar
                    role="img"
                    aria-label={name}
                    sx={{
                      width: AVATAR_SIZE,
                      height: AVATAR_SIZE,
                      fontSize: 14,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                    }}
                  >
                    {applicant.firstName?.[0]}
                    {applicant.lastName?.[0]}
                  </Avatar>
                </Tooltip>
              );
            })}
          </AvatarStack>
        </Stack>
      )}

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

export default JobApplicationsPageContent;
