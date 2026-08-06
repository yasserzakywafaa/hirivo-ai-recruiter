"use client";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  ThemeProvider,
  Typography,
} from "@mui/material";
import {
  CheckCircle,
  Email,
  Schedule,
  VideoCameraFront,
} from "@mui/icons-material";
import {
  CustomTavusConfig,
  SessionInterview,
  VideoInterview,
  VideoInterviewConversation,
} from "@/src/lib/types/interview";
import {
  JobApplicationDataForInterview,
  JobApplicationStatus,
} from "@/src/lib/types/job";
import { Languages, SupportedLanguages } from "@/src/lib/types/languages";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";
import { useEffect, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import Image from "next/image";
import InterviewPageCompletedSection from "./InterviewPageCompletedSection";
import InterviewPageNotMatchedSection from "./InterviewPageNotMatchedSection";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { User } from "@/src/lib/types/user";
import VideoCallPlayer from "@/src/components/shared/VideoCallPlayer/VideoCallPlayer";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { createCompanyTheme } from "@/src/lib/utils/createCompanyTheme";
import { getCompanyAdminUserByCompanyId } from "@/src/lib/api/(services)/company";
import routes from "@/src/lib/application/routes";
import { sendInterviewLinkEmail } from "@/src/lib/api/(services)/sendInterviewLinkEmail";
import { useTranslations } from "next-intl";

interface InterviewPageContentProps {
  locale: string;
  companySlug: string;
  jobSlug: string;
  jobApplicationId: string;
}

const InterviewPageContent = ({
  locale,
  companySlug,
  jobSlug,
  jobApplicationId,
}: InterviewPageContentProps) => {
  const hasDirectionRtl = locale === "ar";
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [interviewConversation, setInterviewConversation] =
    useState<VideoInterviewConversation>();
  const [jobApplicationData, setJobApplicationData] =
    useState<JobApplicationDataForInterview | null>(null);
  const [companyAdminUser, setCompanyAdminUser] = useState<User | null>(null);
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const companyTheme = createCompanyTheme(
    jobApplicationData?.company.mainColor,
    "light"
  );

  const interviewLanguage = Languages.find((lang) => {
    return (
      lang.value ===
      jobApplicationData?.job.jobParams.interviewProcess.interviewLanguage
    );
  })?.value;
  const interviewLanguageTranslationKey =
    `DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.OPTIONS.${interviewLanguage?.toUpperCase()}` as any;

  const statusNotMatched =
    jobApplicationData &&
    jobApplicationData?.jobApplication.status ===
      JobApplicationStatus.NOT_MATCHED;
  const statusInterviewed =
    jobApplicationData &&
    jobApplicationData?.jobApplication.status ===
      JobApplicationStatus.INTERVIEWED;
  const statusPendingInterview =
    jobApplicationData &&
    jobApplicationData?.jobApplication.status ===
      JobApplicationStatus.PENDING_INTERVIEW;

  const handleFetchAllDataForInterview = async () => {
    try {
      const response = await fetch(
        END_POINTS.JOB.GET_ALL_DATA_FOR_INTERVIEW(jobApplicationId)
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      if (data.success) {
        const adminUser = await getCompanyAdminUserByCompanyId(
          data.results.company._id
        );
        setCompanyAdminUser(adminUser);
        setJobApplicationData(data.results);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error("❌ Error fetching all data for interview:", error);
      throw error;
    }
  };

  const handleStartInterview = async () => {
    setIsLoading(true);
    try {
      const payload: Partial<SessionInterview> = {
        date: new Date(),
        jobId: jobApplicationData?.job._id || "",
        jobApplicationId: jobApplicationId,
        jobDetails: {
          jobSlug,
          jobTitle: jobApplicationData?.job.jobParams.title || "",
          jobDescription: jobApplicationData?.job.jobParams.description || "",
          interviewLanguage:
            jobApplicationData?.job.jobParams.interviewProcess
              .interviewLanguage || SupportedLanguages.en,
        },
        candidateId: jobApplicationData?.candidate._id || "",
        candidateInfo: {
          firstName: jobApplicationData?.candidate.firstName || "",
          lastName: jobApplicationData?.candidate.lastName || "",
          resume: jobApplicationData?.candidate.candidateResume.resumeUrl || "",
          resumeParsedText:
            jobApplicationData?.candidate.candidateResume.resumeParsedText ||
            "",
        },
        customTavusConfig: {
          personaId: APP_CONSTANTS.TAVUS_PERSONA.PERSONA_ID_BY_LANGUAGE(
            jobApplicationData?.job.jobParams.interviewProcess
              .interviewLanguage || SupportedLanguages.en
          ),
          replicaId: APP_CONSTANTS.TAVUS_PERSONA.REPLICA_ID,
          useDynamicConfig: APP_CONSTANTS.TAVUS_PERSONA.USE_DYNAMIC_CONFIG,
        } as CustomTavusConfig,
        locale: locale as LocaleCodeEnum,
      };

      // Create new session (interview session)
      const newSessionResponse = await fetch(
        END_POINTS.INTERVIEW.SESSION.START,
        {
          method: "POST",
          body: JSON.stringify({ sessionData: payload }),
          headers: { "Content-Type": "application/json" },
        }
      );
      const newSessionData = await newSessionResponse.json();
      setInterviewId(newSessionData.interviewId);

      // Start interview for job application
      const response = await fetch(
        END_POINTS.JOB.START_INTERVIEW_FOR_JOB_APPLICATION(jobApplicationId),
        {
          method: "POST",
          body: JSON.stringify({
            locale,
            jobApplicationId,
            candidateId: jobApplicationData?.candidate._id,
            interviewId: newSessionData.interviewId,
            jobId: jobApplicationData?.job._id,
            customTavusConfig: payload.customTavusConfig,
          }),
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.status !== 200) {
        throw new Error(response.statusText);
      }

      const startInterviewData = await response.json();

      setShowVideoPlayer(true);
      setInterviewConversation(startInterviewData.results);
    } catch (error) {
      console.error("❌ Error starting interview:", error);
      Notify({
        content: "Error starting interview!",
        type: ToastTypes.Error,
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndInterview = async (): Promise<void> => {
    if (interviewConversation?.status !== "active") {
      console.log("📞❌ Interview already not active");
      return;
    }

    setIsLoading(true);
    try {
      console.log("📞🔍 Ending conversation via endpoint");
      const endInterviewResponse = await axiosInstance.post<VideoInterview>(
        END_POINTS.INTERVIEW.VIDEO_INTERVIEW.END,
        { conversationId: interviewConversation?.conversationId }
      );

      setInterviewConversation(endInterviewResponse.data.conversation);
    } catch (error) {
      console.error(
        `❌ Error ending conversation ${interviewConversation?.conversationId}:`,
        error
      );
      throw error;
    } finally {
      setIsLoading(false);
      setShowVideoPlayer(false);
    }
  };

  const handleSendEmail = async () => {
    try {
      setIsLoading(true);

      const interviewLink = `${APP_CONSTANTS.APP_URL}/${
        interviewLanguage || SupportedLanguages.en
      }${routes.jobs.interview(companySlug, jobSlug, jobApplicationId)}`;

      if (
        !jobApplicationData?.candidate.email ||
        !jobApplicationData?.company._id ||
        !jobApplicationData?.job.jobParams.title ||
        !jobApplicationData?.company.name
      ) {
        throw new Error("Missing required data");
      }

      const data = await sendInterviewLinkEmail({
        locale,
        userId: companyAdminUser?._id || "",
        candidateEmail: jobApplicationData?.candidate.email,
        companyId: jobApplicationData?.company._id,
        candidateName:
          jobApplicationData?.candidate.firstName +
          " " +
          jobApplicationData?.candidate.lastName,
        jobTitle: jobApplicationData?.job.jobParams.title,
        interviewLanguage:
          jobApplicationData?.job.jobParams.interviewProcess
            .interviewLanguage || SupportedLanguages.en,
        companyName: jobApplicationData?.company.name,
        interviewLink: interviewLink,
        companyWebsite: jobApplicationData?.company.website,
        integrationAccountName:
          companyAdminUser?.integrations.GMAIL?.accountName,
      });

      Notify({
        content: data.message,
        type: ToastTypes.Success,
      });
    } catch (error) {
      console.error("❌ Error sending email:", error);
      Notify({
        content: "Error sending email",
        type: ToastTypes.Error,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleFetchAllDataForInterview();
  }, [jobApplicationId]);

  if (statusNotMatched) {
    return <InterviewPageNotMatchedSection companyTheme={companyTheme} />;
  }

  if (statusInterviewed) {
    return <InterviewPageCompletedSection companyTheme={companyTheme} />;
  }

  if (statusPendingInterview) {
    return (
      <ThemeProvider theme={companyTheme}>
        <Box
          sx={{
            py: { xs: 0, sm: 0 },
            textAlign: "center",
          }}
        >
          {interviewConversation &&
            interviewConversation.conversationUrl &&
            showVideoPlayer && (
              <>
                <VideoCallPlayer
                  videoCallUrl={interviewConversation?.conversationUrl}
                  handleEndConversation={handleEndInterview}
                  interviewId={interviewId || undefined}
                />

                {/* Job Information Card */}
                {jobApplicationData && (
                  <Card
                    sx={{
                      my: 3,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: `${borderRadius}px`,
                      boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    }}
                  >
                    <CardContent>
                      <Stack spacing={3} alignItems="center">
                        {jobApplicationData?.company.logo && (
                          <Box
                            sx={{
                              mb: 4,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Image
                              src={jobApplicationData?.company.logo || ""}
                              alt={jobApplicationData?.company.name || ""}
                              width={100}
                              height={100}
                              style={{
                                width: "100%",
                                maxWidth: "50%",
                                height: "auto",
                                objectFit: "contain",
                              }}
                            />
                          </Box>
                        )}
                        <Box sx={{ textAlign: "center" }}>
                          <Typography variant="h5" component="h2" gutterBottom>
                            {jobApplicationData.job.jobParams.title}
                          </Typography>
                          <Typography
                            variant="subtitle1"
                            color="primary"
                            gutterBottom
                          >
                            {t(
                              "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.AT"
                            )}{" "}
                            {jobApplicationData.company.name}
                          </Typography>
                          {jobApplicationData.job.jobParams.location && (
                            <Typography variant="body2" color="text.secondary">
                              📍 {jobApplicationData.job.jobParams.location}
                            </Typography>
                          )}
                          {jobApplicationData?.job.jobParams.interviewProcess
                            .interviewLanguage && (
                            <Box
                              display="flex"
                              alignItems="center"
                              gap={1}
                              my={2}
                            >
                              <Typography
                                variant="body2"
                                fontWeight={600}
                                color="text.secondary"
                              >
                                {t(
                                  "PAGES.COMPANY_JOBS.APPLY_FOR_JOB.INTERVIEW_LANGUAGE"
                                )}
                                :
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {t(interviewLanguageTranslationKey)}
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            flexWrap: "wrap",
                            justifyContent: "center",
                          }}
                        >
                          <Chip
                            icon={<Schedule />}
                            label={t(
                              "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.AI_INTERVIEW"
                            )}
                            color="primary"
                            variant="outlined"
                            sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                          />
                          <Chip
                            icon={<CheckCircle />}
                            label={t(
                              "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.APPLICATION_SUBMITTED"
                            )}
                            color="success"
                            variant="outlined"
                            sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                          />
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

          {!interviewConversation && !showVideoPlayer && (
            <>
              {/* Job Information Card */}
              {jobApplicationData && (
                <Card
                  sx={{
                    mb: 6,
                    borderRadius: `${borderRadius}px`,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <CardContent>
                    <Grid
                      container
                      spacing={3}
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        alignItems: { xs: "center", md: "flex-start" },
                        flexDirection: { xs: "column-reverse", md: "row" },
                      }}
                    >
                      <Grid
                        size={{ xs: 12, md: 6 }}
                        sx={{ textAlign: "center" }}
                      >
                        {jobApplicationData?.candidate.candidateRelevancy
                          .isRelevant && (
                          <Alert
                            severity="success"
                            icon={<></>}
                            sx={{ marginY: 1 }}
                          >
                            <List
                              sx={{
                                textAlign: hasDirectionRtl ? "right" : "left",
                              }}
                            >
                              <Typography variant="h6" gutterBottom>
                                {t(
                                  "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.INSTRUCTIONS.TITLE"
                                )}
                              </Typography>
                              <ListItem>
                                <ListItemText
                                  primary={t(
                                    "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.INSTRUCTIONS.STEP_1"
                                  )}
                                />
                              </ListItem>
                              <ListItem>
                                <ListItemText
                                  primary={t(
                                    "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.INSTRUCTIONS.STEP_2"
                                  )}
                                />
                              </ListItem>
                              <ListItem>
                                <ListItemText
                                  primary={t(
                                    "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.INSTRUCTIONS.STEP_3"
                                  )}
                                />
                              </ListItem>
                              <ListItem>
                                <ListItemText
                                  primary={t(
                                    "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.INSTRUCTIONS.STEP_4"
                                  )}
                                />
                              </ListItem>
                            </List>
                          </Alert>
                        )}
                      </Grid>

                      <Grid
                        size={{ xs: 12, md: 6 }}
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                      >
                        <List sx={{ gap: 2, paddingY: 0 }}>
                          {/* Send Interview Link to Email Button */}
                          {companyAdminUser?.integrations?.GMAIL
                            ?.isConnected && (
                            <ListItem
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-start",
                                alignItems: "flex-start",
                              }}
                            >
                              <Card>
                                <CardContent sx={{ p: 1.5 }}>
                                  <Typography variant="h6" gutterBottom>
                                    {t(
                                      "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.NOT_READY_FOR_INTERVIEW"
                                    )}
                                  </Typography>
                                  <Alert
                                    severity="info"
                                    sx={{ width: "100%" }}
                                    icon={<></>}
                                  >
                                    <Typography
                                      variant="body1"
                                      color="text.secondary"
                                    >
                                      {t(
                                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.SEND_INTERVIEW_LINK_TO_EMAIL"
                                      )}
                                    </Typography>
                                    <Typography fontWeight={600}>
                                      {jobApplicationData?.candidate.email}
                                    </Typography>
                                  </Alert>
                                  <Button
                                    variant="contained"
                                    size="large"
                                    onClick={handleSendEmail}
                                    loading={isLoading}
                                    fullWidth
                                    loadingIndicator={<LoaderLogoDots />}
                                    sx={{
                                      borderRadius: `${borderRadius}px`,
                                      textTransform: "none",
                                      gap: 2,
                                      mt: 1,
                                    }}
                                  >
                                    <Email />
                                    <Stack alignItems="flex-start">
                                      <Typography variant="h6">
                                        {t(
                                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.RECEIVE_VIA_EMAIL"
                                        )}
                                      </Typography>
                                    </Stack>
                                  </Button>
                                </CardContent>
                              </Card>
                            </ListItem>
                          )}

                          {/* Start Interview Button */}
                          <ListItem>
                            <Button
                              variant="contained"
                              size="large"
                              fullWidth
                              onClick={handleStartInterview}
                              loading={isLoading}
                              loadingIndicator={<LoaderLogoDots />}
                              sx={{
                                borderRadius: `${borderRadius}px`,
                                textTransform: "none",
                                gap: 1,
                              }}
                            >
                              <VideoCameraFront />
                              <Typography variant="h6">
                                {t(
                                  "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.START_INTERVIEW"
                                )}
                              </Typography>
                            </Button>
                          </ListItem>

                          <ListItem sx={{ justifyContent: "center" }}>
                            {jobApplicationData?.job.jobParams.interviewProcess
                              .interviewLanguage && (
                              <Box display="flex" gap={1}>
                                <Typography
                                  variant="body2"
                                  fontWeight={600}
                                  color="text.secondary"
                                >
                                  {t(
                                    "PAGES.COMPANY_JOBS.APPLY_FOR_JOB.INTERVIEW_LANGUAGE"
                                  )}
                                  :
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {t(interviewLanguageTranslationKey)}
                                </Typography>
                              </Box>
                            )}
                          </ListItem>
                        </List>
                      </Grid>

                      <Box
                        sx={{
                          display: { xs: "block", sm: "block", md: "none" },
                        }}
                      >
                        {jobApplicationData?.company.logo && (
                          <Box
                            sx={{
                              display: { xs: "flex", sm: "flex", md: "none" },
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Image
                              src={jobApplicationData?.company.logo || ""}
                              alt={jobApplicationData?.company.name || ""}
                              width={100}
                              height={100}
                              style={{
                                width: "100%",
                                maxWidth: "20%",
                                height: "auto",
                                objectFit: "contain",
                              }}
                            />
                          </Box>
                        )}

                        <Typography variant="h5" component="h2" gutterBottom>
                          {jobApplicationData.job.jobParams.title}
                        </Typography>
                      </Box>
                    </Grid>
                  </CardContent>
                </Card>
              )}

              <Grid container spacing={2} sx={{ padding: 2 }}>
                {/* Company Information */}
                <Grid size={{ xs: 12, md: 12 }}>
                  <Stack spacing={3} alignItems="center">
                    {jobApplicationData?.company.logo && (
                      <Box
                        sx={{
                          mb: 4,
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Image
                          src={jobApplicationData?.company.logo || ""}
                          alt={jobApplicationData?.company.name || ""}
                          width={100}
                          height={100}
                          style={{
                            width: "100%",
                            maxWidth: "50%",
                            height: "auto",
                            objectFit: "contain",
                          }}
                        />
                      </Box>
                    )}

                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h5" component="h2" gutterBottom>
                        {jobApplicationData.job.jobParams.title}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        color="primary"
                        gutterBottom
                      >
                        {t("PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.AT")}{" "}
                        {jobApplicationData.company.name}
                      </Typography>
                      {jobApplicationData.job.jobParams.location && (
                        <Typography variant="body2" color="text.secondary">
                          📍 {jobApplicationData.job.jobParams.location}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        flexWrap: "wrap",
                        justifyContent: "center",
                      }}
                    >
                      <Chip
                        icon={<Schedule />}
                        label={t(
                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.AI_INTERVIEW"
                        )}
                        color="primary"
                        variant="outlined"
                        sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                      />
                      <Chip
                        icon={<CheckCircle />}
                        label={t(
                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.JOB_CARD.APPLICATION_SUBMITTED"
                        )}
                        color="success"
                        variant="outlined"
                        sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                      />
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </>
          )}

          {interviewConversation?.status === "ended" && (
            <Card
              sx={{
                mb: 6,
                borderRadius: `${borderRadius}px`,
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                border: "1px solid",
                borderColor: "success.main",
                background: "linear-gradient(135deg, #f8fffe 0%, #f0fff4 100%)",
              }}
            >
              <CardContent sx={{ p: 6 }}>
                <Stack spacing={4} alignItems="center">
                  {/* Success Icon */}
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: "success.main",
                    }}
                  >
                    <CheckCircle sx={{ fontSize: 40, color: "white" }} />
                  </Avatar>

                  {/* Thank You Message */}
                  <Box sx={{ textAlign: "center" }}>
                    <Typography
                      variant="h4"
                      component="h2"
                      color="success.main"
                      gutterBottom
                      sx={{ fontWeight: "bold", mb: 2 }}
                    >
                      {t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.THANK_YOU"
                      )}{" "}
                      🎉
                    </Typography>

                    <Typography
                      variant="h6"
                      color="text.primary"
                      gutterBottom
                      sx={{ mb: 3 }}
                    >
                      {t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.THANK_YOU_MESSAGE_1"
                      )}
                    </Typography>

                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{ maxWidth: 600, mx: "auto", lineHeight: 1.6 }}
                    >
                      {t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.THANK_YOU_MESSAGE_2"
                      )}
                    </Typography>
                  </Box>

                  {/* Status Chips */}
                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      flexWrap: "wrap",
                      justifyContent: "center",
                    }}
                  >
                    <Chip
                      icon={<CheckCircle />}
                      label={t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.INTERVIEW_COMPLETED"
                      )}
                      color="success"
                      sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                    />
                    <Chip
                      icon={<Schedule />}
                      label={t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.EVALUATION_IN_PROGRESS"
                      )}
                      color="warning"
                      variant="outlined"
                      sx={{ fontSize: "0.9rem", py: 2, px: 1 }}
                    />
                  </Box>

                  {/* Next Steps */}
                  <Box
                    sx={{
                      backgroundColor: "rgba(76, 175, 80, 0.05)",
                      borderRadius: `${borderRadius}px`,
                      p: 3,
                      width: "100%",
                      maxWidth: 500,
                    }}
                  >
                    <Typography
                      variant="h6"
                      color="text.primary"
                      gutterBottom
                      sx={{ textAlign: "center", mb: 2 }}
                    >
                      {t(
                        "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.NEXT_CARD.WHAT_HAPPENS_NEXT"
                      )}
                    </Typography>

                    <Stack spacing={2} sx={{ textAlign: "left" }}>
                      <Typography variant="body2" color="text.secondary">
                        📊{" "}
                        {t(
                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.NEXT_CARD.OUR_TEAM_WILL_ANALYZE"
                        )}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        🤝{" "}
                        {t(
                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.NEXT_CARD.IF_SUCCESSFUL",
                          {
                            companyName: jobApplicationData?.company.name || "",
                          }
                        )}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        ⏱️{" "}
                        {t(
                          "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.NEXT_CARD.EXPECTED_EVALUATION_TIME"
                        )}
                      </Typography>
                    </Stack>
                  </Box>

                  {/* Additional Message */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontStyle: "italic",
                      textAlign: "center",
                      maxWidth: 400,
                      mx: "auto",
                    }}
                  >
                    {t(
                      "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.POST_INTERVIEW.FOOTER_QUOTE"
                    )}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={companyTheme}>
      <Box sx={{ py: { xs: 4, sm: 8 }, textAlign: "center" }}>
        {APP_CONSTANTS.IS_LOCAL ? (
          // <VideoCallPlayer
          //   videoCallUrl={"rwer"}
          //   handleEndConversation={handleEndInterview}
          //   interviewId={"wefwe"}
          // />
          <></>
        ) : (
          <LoaderLogo />
        )}
      </Box>
    </ThemeProvider>
  );
};

export default InterviewPageContent;
