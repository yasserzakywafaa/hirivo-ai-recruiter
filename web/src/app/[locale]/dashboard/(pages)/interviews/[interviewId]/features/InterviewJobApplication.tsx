import {
  AttachMoney,
  CalendarToday,
  Description,
  Email,
  LinkedIn,
  LocationOn,
  Phone,
  Web,
  Work,
} from "@mui/icons-material";
import {
  Box,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { JobApplication } from "@/src/lib/types/job";
import { useTranslations } from "next-intl";

interface InterviewJobApplicationProps {
  jobApplication: JobApplication | undefined;
}

const InterviewJobApplication = (props: InterviewJobApplicationProps) => {
  const { jobApplication } = props;
  const t = useTranslations();

  if (!jobApplication) {
    return (
      <Box sx={{ mt: 4, p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.NOT_AVAILABLE")}
        </Typography>
      </Box>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  return (
    <Box sx={{ mt: 4, p: 3 }}>
      <Grid container spacing={4}>
        {/* Candidate Profile Section */}
        <Stack direction="row" flexWrap="wrap" gap={4}>
          <List>
            <ListItem>
              <ListItemIcon>
                <Email />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.email}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.EMAIL"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <Phone />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.phone}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.PHONE"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <LocationOn />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.location}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.LOCATION"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <AttachMoney />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.expectedSalary}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.EXPECTED_SALARY"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CalendarToday />
              </ListItemIcon>
              <ListItemText
                primary={formatDate(jobApplication.appliedAt.toString())}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.APPLIED_AT"
                )}
              />
            </ListItem>

            {jobApplication.availableStartDate && (
              <ListItem>
                <ListItemIcon>
                  <CalendarToday />
                </ListItemIcon>
                <ListItemText
                  primary={jobApplication.availableStartDate}
                  secondary={t(
                    "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.AVAILABLE_START_DATE"
                  )}
                />
              </ListItem>
            )}

            <ListItem>
              <ListItemIcon>
                <LinkedIn />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.linkedinUrl}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.LINKEDIN"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <Web />
              </ListItemIcon>
              <ListItemText
                primary={jobApplication.portfolioUrl}
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.PORTFOLIO"
                )}
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <Work />
              </ListItemIcon>
              <ListItemText
                primary={
                  jobApplication.willingToRelocate
                    ? t("COMMON.YES")
                    : t("COMMON.NO")
                }
                secondary={t(
                  "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.WILLING_TO_RELOCATE"
                )}
              />
            </ListItem>
          </List>
        </Stack>

        {/* Application Details Section */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box sx={{ mb: 4 }}>
            {/* Cover Letter */}
            {jobApplication.coverLetter && (
              <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
                <Typography
                  variant="h6"
                  color="primary"
                  gutterBottom
                  sx={{ display: "flex", alignItems: "center" }}
                >
                  <Description sx={{ mr: 1 }} />
                  {t(
                    "DASHBOARD.PAGES.INTERVIEW_DETAILS.JOB_APPLICATION.COVER_LETTER"
                  )}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    whiteSpace: "pre-line",
                    lineHeight: 1.6,
                    bgcolor: "grey.50",
                    p: 2,
                    borderRadius: 1,
                  }}
                >
                  {jobApplication.coverLetter}
                </Typography>
              </Paper>
            )}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default InterviewJobApplication;
