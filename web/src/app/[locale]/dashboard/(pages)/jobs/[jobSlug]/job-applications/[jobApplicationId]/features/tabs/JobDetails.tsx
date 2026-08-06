"use client";

import { Job } from "@/src/lib/types/job";
import { getCurrencySymbol } from "@/src/lib/utils/getCurrencySymbol";
import { formatDate } from "@/src/lib/utils/formatDate";
import { DateRange, Email, LocationOn, AttachMoney } from "@mui/icons-material";
import {
  Chip,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import { useTranslations } from "next-intl";

interface JobDetailsProps {
  job: Job;
}

const JobDetails = (props: JobDetailsProps) => {
  const { job } = props;
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION.JOB_DETAILS"
  );

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 12 }}>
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
          <ListItem>
            <ListItemIcon>
              <DateRange color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={formatDate(job.createdAt)}
              secondary={t("CREATED_AT")}
            />
          </ListItem>

          <ListItem>
            <ListItemIcon>
              <Email color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={job.jobParams.title}
              secondary={t("TITLE")}
            />
          </ListItem>

          {job.jobParams.location && (
            <ListItem>
              <ListItemIcon>
                <LocationOn color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={job.jobParams.location ?? "-"}
                secondary={t("LOCATION")}
              />
            </ListItem>
          )}

          <ListItem>
            <ListItemIcon>
              <AttachMoney color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={
                job.jobParams.salary
                  ? `${getCurrencySymbol(job.jobParams.currency)} ${
                      job.jobParams.salary
                    }`
                  : "-"
              }
              secondary={t("EXPECTED_SALARY")}
            />
          </ListItem>
        </List>
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Typography variant="h6" color="primary" gutterBottom mb={2}>
          {t("JOB_DESCRIPTION")}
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
          {job.jobParams.description}
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Typography variant="h6" color="primary" gutterBottom mb={2}>
          {t("INTERVIEW_QUESTIONS")}
        </Typography>

        {job.jobParams.interviewProcess.questions.map((question) => (
          <Chip
            key={question}
            label={question}
            color="primary"
            sx={{ mb: 1, fontSize: "1rem" }}
            variant="outlined"
          />
        ))}
      </Grid>
    </Grid>
  );
};

export default JobDetails;
