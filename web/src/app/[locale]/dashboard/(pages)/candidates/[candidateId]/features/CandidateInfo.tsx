import { downloadWithAuth } from "@/src/lib/utils/downloadWithAuth";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import {
  BusinessCenter,
  CalendarToday,
  DateRange,
  Email,
  FileDownload,
  Person,
  Phone,
  Star,
} from "@mui/icons-material";
import {
  getJobApplicationStatusColor,
  getJobApplicationStatusLabel,
} from "@/src/lib/utils/jobApplicationStatusUtils";

import { Candidate } from "@/src/lib/types/candidate";
import { CandidateJobApplications } from "../../store/state";
import CandidateResumeSummary from "../../../../../../../components/dashboard/CandidateResumeSummary";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import Link from "next/link";
import routes from "@/src/lib/application/routes";
import { useTranslations } from "next-intl";

interface CandidateInfoProps {
  candidate: Candidate | null;
  candidateJobApplications: CandidateJobApplications[];
  titleStyle?: React.CSSProperties;
}

const CandidateInfo = (props: CandidateInfoProps) => {
  const { candidate, candidateJobApplications, titleStyle } = props;
  const t = useTranslations();

  if (!candidate) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <Person sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          {t("DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.INFO_NOT_AVAILABLE")}
        </Typography>
      </Box>
    );
  }

  const createdDate = new Date(candidate.createdAt).toLocaleDateString();
  const updatedDate = new Date(candidate.updatedAt).toLocaleDateString();

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header Section */}
      <Card
        sx={{
          mb: 4,
          background: (theme) =>
            `linear-gradient(135deg, ${alpha(
              theme.palette.primary.main,
              0.1
            )} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
          border: (theme) =>
            `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid
              size={{ xs: 12, sm: 3, md: 3 }}
              sx={{ textAlign: { xs: "center", md: "left" } }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  // alignItems: "center",
                }}
              >
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    bgcolor: "primary.main",
                    fontSize: 48,
                    mb: 2,
                    boxShadow: (theme) => theme.shadows[8],
                  }}
                  src={candidate.pictureUrl}
                >
                  {`${candidate.firstName?.[0] ?? ""}`}
                  {`${candidate.lastName?.[0] ?? ""}`}
                </Avatar>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 3, md: 6 }}>
              <Typography
                variant="h4"
                component="h1"
                fontWeight="bold"
                color="primary.main"
                gutterBottom
                sx={{ width: "fit-content" }}
                style={titleStyle}
              >
                {candidate.firstName} {candidate.lastName}
              </Typography>

              <Stack spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Email sx={{ color: "text.secondary", fontSize: 20 }} />
                  <Typography variant="body1">{candidate.email}</Typography>
                </Box>

                {candidate.phone && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Phone sx={{ color: "text.secondary", fontSize: 20 }} />
                    <Typography variant="body1">{candidate.phone}</Typography>
                  </Box>
                )}

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <BusinessCenter
                    sx={{ color: "text.secondary", fontSize: 20 }}
                  />
                  <Typography variant="body1">
                    {candidateJobApplications.length} job application
                    {candidateJobApplications.length !== 1 ? "s" : ""}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 3, md: 3 }}>
              {candidate.candidateRelevancy.score !== null && (
                <>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <Star sx={{ color: "warning.main", fontSize: 30 }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={t(
                          "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.LATEST_RESUME_SCORE"
                        )}
                        secondary={`${candidate.candidateRelevancy.score}/100`}
                        slotProps={{
                          secondary: {
                            sx: {
                              fontSize: 20,
                              fontWeight: "bold",
                            },
                          },
                        }}
                      />
                    </ListItem>

                    <ListItem>
                      <ListItemIcon>
                        <Star sx={{ color: "warning.main", fontSize: 30 }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={t(
                          "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.LATEST_OVERALL_SCORE"
                        )}
                        secondary={
                          candidate.overallScore
                            ? `${candidate.overallScore}/100`
                            : "-"
                        }
                        slotProps={{
                          secondary: {
                            sx: {
                              fontSize: 20,
                              fontWeight: "bold",
                            },
                          },
                        }}
                      />
                    </ListItem>
                  </List>
                </>
              )}

              {candidate.candidateResume.resumeUrl ? (
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<FileDownload />}
                  onClick={() =>
                    downloadWithAuth(
                      END_POINTS.CANDIDATE.DOWNLOAD_RESUME(candidate._id!),
                      `${candidate.firstName}-${candidate.lastName}__${candidate.candidateResume.resumeOriginalName}`
                    ).catch((error) => console.error("❌ Resume download failed", error))
                  }
                >
                  {t(
                    "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.DOWNLOAD_RESUME"
                  )}
                </Button>
              ) : (
                <Chip
                  label={t(
                    "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.NO_RESUME_AVAILABLE"
                  )}
                  color="warning"
                  variant="outlined"
                />
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={4}>
        {/* Resume Summary */}
        <Grid size={{ xs: 12, md: 8 }}>
          <CandidateResumeSummary candidate={candidate} />
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* JOB APPLICATIONS */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <BusinessCenter
                    sx={{ color: "primary.main", fontSize: 24 }}
                  />
                  <Typography variant="h6" fontWeight="bold">
                    {t(
                      "DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.JOB_APPLICATIONS"
                    )}
                  </Typography>
                </Box>

                <List dense>
                  {candidateJobApplications.map((jobApplication) => (
                    <ListItem disablePadding key={jobApplication._id}>
                      <Button
                        component={Link}
                        fullWidth
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                        variant="outlined"
                        href={routes.dashboard.jobs.jobApplicationById(
                          jobApplication.job.slug,
                          jobApplication._id!
                        )}
                      >
                        <Typography variant="body1">
                          {jobApplication.job.jobParams.title}
                        </Typography>
                        <Typography variant="body1">
                          <Chip
                            label={getJobApplicationStatusLabel(
                              jobApplication.status
                            )}
                            color={getJobApplicationStatusColor(
                              jobApplication.status
                            )}
                            size="small"
                            variant="filled"
                            sx={{
                              fontWeight: "bold",
                              fontSize: "0.75rem",
                              minWidth: 120,
                            }}
                          />
                        </Typography>
                      </Button>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <DateRange sx={{ color: "primary.main", fontSize: 24 }} />
                  <Typography variant="h6" fontWeight="bold">
                    {t("DASHBOARD.PAGES.CANDIDATES.CANDIDATE_INFO.TIMELINE")}
                  </Typography>
                </Box>

                <List dense>
                  <ListItem disablePadding>
                    <ListItemIcon>
                      <CalendarToday
                        sx={{ color: "text.secondary", fontSize: 20 }}
                      />
                    </ListItemIcon>
                    <ListItemText primary="Created" secondary={createdDate} />
                  </ListItem>
                  <ListItem disablePadding>
                    <ListItemIcon>
                      <CalendarToday
                        sx={{ color: "text.secondary", fontSize: 20 }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary="Last Updated"
                      secondary={updatedDate}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CandidateInfo;
