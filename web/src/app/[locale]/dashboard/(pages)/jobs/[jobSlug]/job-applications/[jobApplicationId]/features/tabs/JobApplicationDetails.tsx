"use client";

import {
  AttachMoney,
  CalendarToday,
  DateRange,
  Email,
  FreeCancellation,
  Language,
  LinkedIn,
  LocationOn,
  Phone,
  Work,
} from "@mui/icons-material";
import {
  Box,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { JobApplication, JobApplicationStatus } from "@/src/lib/types/job";

import JobApplicationStatusSelector from "@/src/components/dashboard/JobApplicationStatusSelector";
import { formatDate } from "@/src/lib/utils/formatDate";
import { formatSalary } from "@/src/lib/utils/stringUtils";
import { useTranslations } from "next-intl";

interface JobApplicationDetailsProps {
  jobApplication: JobApplication;
  updateJobApplicationStatus: (
    jobApplicationId: string,
    newStatus: JobApplicationStatus
  ) => Promise<void>;
}

const JobApplicationDetails = (props: JobApplicationDetailsProps) => {
  const { jobApplication, updateJobApplicationStatus } = props;
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION.APPLICATION_DETAILS"
  );

  const handleStatusChange = (status: JobApplicationStatus) => {
    if (jobApplication._id) {
      updateJobApplicationStatus(jobApplication._id, status);
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <List
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            flexWrap: "wrap",
            gap: 2,
            "& .MuiListItem-root": {
              width: { xs: "100%", sm: "100%", md: "calc(50% - 16px)" },
            },
          }}
        >
          {jobApplication.status && (
            <ListItem>
              <ListItemIcon>
                <FreeCancellation color="primary" />
              </ListItemIcon>

              <JobApplicationStatusSelector
                currentStatus={jobApplication.status}
                onStatusChange={handleStatusChange}
                size="medium"
              />
            </ListItem>
          )}

          <ListItem>
            <ListItemIcon>
              <DateRange color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={formatDate(jobApplication.appliedAt)}
              secondary={t("APPLIED_AT")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <Email color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={jobApplication.email}
              secondary={t("EMAIL")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <Phone color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={jobApplication.phone.length ? jobApplication.phone : "-"}
              secondary={t("PHONE")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <LocationOn color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={
                jobApplication.location?.length ? jobApplication.location : "-"
              }
              secondary={t("LOCATION")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <AttachMoney color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={formatSalary(
                Number(jobApplication.expectedSalary),
                jobApplication.currency
              )}
              secondary={t("EXPECTED_SALARY")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <LinkedIn color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={jobApplication.linkedinUrl ?? "-"}
              secondary={t("LINKEDIN")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <Language color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={jobApplication.portfolioUrl ?? "-"}
              secondary={t("PORTFOLIO")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <CalendarToday color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={
                jobApplication.availableStartDate
                  ? formatDate(jobApplication.availableStartDate)
                  : "-"
              }
              secondary={t("AVAILABLE_START_DATE")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <Work color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={jobApplication.willingToRelocate ? "Yes" : "No"}
              secondary={t("WILLING_TO_RELOCATE")}
            />
          </ListItem>
        </List>
      </Grid>

      {/* Cover Letter Section */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h6" color="primary" gutterBottom>
              Cover Letter
            </Typography>

            <Typography
              variant="body1"
              sx={{
                p: 2,
                borderRadius: 1,
                lineHeight: 1.6,
                bgcolor: "grey.50",
                minHeight: "200px",
                whiteSpace: "pre-line",
              }}
            >
              {jobApplication.coverLetter || "No cover letter provided"}
            </Typography>
          </Box>
        </Stack>
      </Grid>
    </Grid>
  );
};

export default JobApplicationDetails;
