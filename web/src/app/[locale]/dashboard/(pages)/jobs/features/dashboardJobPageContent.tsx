"use client";

import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { Alert, AlertTitle, Chip } from "@mui/material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { IncludedFields, JobPageMode } from "../store/state";
import { Job, JobParams, JobStatus } from "@/src/lib/types/job";
import { Languages, SupportedLanguages } from "@/src/lib/types/languages";
import React, { ReactNode, useEffect, useState } from "react";

import JobStatusSelector from "@/src/components/dashboard/JobStatusSelector";
import { getJobStatusInfo } from "@/src/lib/utils/jobStatusUtils";
import { mapFormDataToJob } from "./mapFormDataToJob";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardJobsContext } from "../store/Provider";
import useJobFormStaticOptions from "./getFormMockedData";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type JobFormErrors = Partial<
  Record<
    keyof JobParams | "submit" | "description" | "interviewProcess",
    string
  >
>;

const validate = (
  form: Job,
  includedFields: Record<string, boolean>
): JobFormErrors => {
  const errors: JobFormErrors = {};
  if (includedFields.title && !form.jobParams.title)
    errors.title = "Job title is required";
  if (includedFields.description && !form.jobParams.description)
    errors.description = "Description is required";
  if (!form.jobParams.interviewProcess.questions.length)
    errors.interviewProcess = "At least one question is required";
  return errors;
};

interface DashboardJobPageContentProps {
  mode: JobPageMode;
  jobId?: string;
  jobSlug?: string;
}

const DashboardJobPageContent = ({
  mode = JobPageMode.CREATE,
  jobId,
  jobSlug,
}: DashboardJobPageContentProps) => {
  const t = useTranslations();
  const router = useRouter();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const {
    store: {
      state: { job },
      setJob,
    },
    manager: { handleUpdateJobStatus },
  } = useDashboardJobsContext();
  const { jobTypes, seniorityLevels, urgencyOptions, currencies, timezones } =
    useJobFormStaticOptions();

  if (!auth || !auth.user) return null;

  const [errors, setErrors] = useState<JobFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [includedFields, setIncludedFields] = useState<IncludedFields>({
    title: true,
    description: true,
    type: false,
    urgency: false,
    salary: false,
    seniority: false,
    location: false,
    timezone: false,
  });

  const {
    manager: { handleCreateJob, handleGetJobBySlug, handleUpdateJob },
  } = useDashboardJobsContext();

  const handleTextFieldChange = (
    e: React.ChangeEvent<{ name?: string; value: unknown } | HTMLInputElement>
  ) => {
    const { name, value } = e.target as HTMLInputElement;

    if (!job) return;

    if (name === "interviewProcess.transcript") {
      setJob({
        ...job,
        jobParams: {
          ...job.jobParams,
          interviewProcess: {
            ...job.jobParams.interviewProcess,
            transcript: value as string,
          },
        },
      });
    } else {
      setJob({
        ...job,
        jobParams: {
          ...job.jobParams,
          [name as keyof JobParams]: value as string,
        },
      });
    }
  };

  const onSelectChange = (
    event: SelectChangeEvent<string>,
    child: ReactNode
  ) => {
    const { name, value } = event.target;

    setJob({
      ...job,
      jobParams: {
        ...job.jobParams,
        [name as keyof JobParams]: value as string,
      },
    });
  };

  const onInterviewLanguageSelectChange = (
    event: SelectChangeEvent<string>,
    child: ReactNode
  ) => {
    const { value } = event.target;

    setJob({
      ...job,
      jobParams: {
        ...job.jobParams,
        interviewProcess: {
          ...job.jobParams.interviewProcess,
          interviewLanguage: value as SupportedLanguages,
        },
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!auth.user || !auth.user.companyId) {
      setErrors({
        submit: "User must have a company to create a job!",
      });
      return;
    }

    const validationErrors = validate(job, includedFields);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);

    const jobData = mapFormDataToJob(
      job,
      auth.user._id,
      auth.user.companyId,
      includedFields
    );

    try {
      if (mode === JobPageMode.CREATE) {
        await handleCreateJob(jobData, auth.user._id, auth.user.companyId);
      } else {
        await handleUpdateJob({ ...job, updatedBy: auth.user._id });
      }

      router.push(routes.dashboard.jobs.root);
    } catch (err) {
      setErrors({ submit: "Failed to create job. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuestionChange = (index: number, value: string) => {
    setJob({
      ...job,
      jobParams: {
        ...job.jobParams,
        interviewProcess: {
          ...job.jobParams.interviewProcess,
          questions: job.jobParams.interviewProcess.questions.map(
            (question, qIndex) => (qIndex === index ? value : question)
          ),
        },
      },
    });
  };

  const handleRemoveQuestion = (index: number) => {
    setJob({
      ...job,
      jobParams: {
        ...job.jobParams,
        interviewProcess: {
          ...job.jobParams.interviewProcess,
          questions: job.jobParams.interviewProcess.questions.filter(
            (_, qIndex) => qIndex !== index
          ),
        },
      },
    });
  };

  const handleAddQuestion = () => {
    setJob({
      ...job,
      jobParams: {
        ...job.jobParams,
        interviewProcess: {
          ...job.jobParams.interviewProcess,
          questions: [...job.jobParams.interviewProcess.questions, ""],
        },
      },
    });
  };

  const handleStatusChange = async (status: JobStatus) => {
    await handleUpdateJobStatus(job._id!, status);
    const updated = await handleGetJobBySlug(jobSlug!);
    setJob(updated);
  };

  const handleFieldToggle =
    (fieldName: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const isChecked = e.target.checked;
      if (!isChecked) {
        setJob({
          ...job,
          jobParams: {
            ...job.jobParams,
            [fieldName]: undefined,
          },
        });
      }
      setIncludedFields((prev) => ({
        ...prev,
        [fieldName]: isChecked,
      }));
    };

  const fetchJob = async (jobSlug: string) => {
    const fetchedJob = await handleGetJobBySlug(jobSlug);
    if (fetchedJob) {
      const objectEntries = Object.entries(fetchedJob.jobParams).map(
        ([key, value]) => [key, true]
      );
      const formEntries = Object.fromEntries(objectEntries);
      setIncludedFields({
        ...includedFields,
        ...formEntries,
      });
    }
    setJob(fetchedJob);
  };

  useEffect(() => {
    if (mode === JobPageMode.EDIT && jobSlug) {
      fetchJob(jobSlug);
    }
  }, [mode, jobSlug]);

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2, p: 2 }}>
      {/* Job Status Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h5"
            component="h2"
            color="primary"
            gutterBottom
            sx={{ mb: 0 }}
          >
            {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_DETAILS.TITLE")}
          </Typography>
        </Box>
        {mode === JobPageMode.EDIT && job?.status ? (
          <JobStatusSelector
            currentStatus={job.status}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <Chip
            size="small"
            color={getJobStatusInfo(job.status).color}
            label={getJobStatusInfo(job.status, t).label}
          />
        )}
      </Box>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_DETAILS.SUBTITLE")}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 4, fontStyle: "italic" }}
      >
        {t(
          "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_DETAILS.CHECKBOXES_SUBTITLE"
        )}
      </Typography>

      <Grid container spacing={3}>
        <Grid container size={{ xs: 12, sm: 12, md: 12 }}>
          {/* Job Title Field */}
          <Grid
            size={{ xs: 12, sm: 6, md: 6 }}
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <Checkbox
              disabled
              checked={includedFields.title}
              onChange={handleFieldToggle("title")}
              size="small"
            />
            {includedFields.title && (
              <TextField
                required
                fullWidth
                name="title"
                value={job.jobParams.title}
                error={!!errors.title}
                helperText={errors.title ?? ""}
                label={t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TITLE.LABEL")}
                placeholder={t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TITLE.PLACEHOLDER"
                )}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                onChange={handleTextFieldChange}
              />
            )}
          </Grid>

          {/* Job Type Field */}
          <Grid
            size={{ xs: 12, sm: 6, md: 6 }}
            sx={{ display: "flex", alignItems: "center" }}
          >
            <Checkbox
              checked={includedFields.type}
              onChange={handleFieldToggle("type")}
              size="small"
            />
            <FormControl fullWidth>
              <InputLabel
                id="job-type-select-label"
                shrink
                required={includedFields.type}
              >
                {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_TYPE.LABEL")}
              </InputLabel>
              <Select
                displayEmpty
                required={includedFields.type}
                disabled={!includedFields.type}
                name="type"
                label="Job Type"
                variant="outlined"
                id="job-type-select"
                value={job.jobParams.type}
                onChange={onSelectChange}
              >
                {jobTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          {/* Job Description Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
            }}
          >
            <Checkbox
              disabled
              checked={includedFields.description}
              onChange={handleFieldToggle("description")}
              size="small"
              sx={{ mt: 1 }}
            />
            <Box sx={{ position: "relative", flex: 1 }}>
              <TextField
                required
                fullWidth
                multiline
                minRows={6}
                maxRows={18}
                name="description"
                label={t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.DESCRIPTION.LABEL"
                )}
                error={!!errors.description}
                helperText={errors.description ?? ""}
                placeholder={t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.DESCRIPTION.PLACEHOLDER"
                )}
                value={job.jobParams.description}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                  input: {
                    inputProps: { maxLength: 8000 },
                  },
                }}
                onChange={handleTextFieldChange}
              />

              <Box
                display="flex"
                justifyContent="flex-end"
                mt={0.5}
                sx={{
                  position: "absolute",
                  bottom: "0.75rem",
                  right: "1rem",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {job.jobParams.description?.length} / 8000
                </Typography>
              </Box>
            </Box>
          </Box>
        </Grid>

        <Grid container size={{ xs: 12, sm: 12, md: 12 }}>
          {/* Urgency Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexBasis: { xs: "100%", sm: "30%" },
            }}
          >
            <Checkbox
              checked={includedFields.urgency}
              onChange={handleFieldToggle("urgency")}
              size="small"
            />

            <FormControl fullWidth>
              <InputLabel
                id="urgency-select-label"
                shrink
                required={includedFields.urgency}
              >
                {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.URGENCY.LABEL")}
              </InputLabel>
              <Select
                displayEmpty
                name="urgency"
                label="Urgency"
                variant="outlined"
                id="urgency-select"
                required={includedFields.urgency}
                disabled={!includedFields.urgency}
                value={job.jobParams.urgency}
                labelId="urgency-select-label"
                onChange={onSelectChange}
              >
                {urgencyOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Budget Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexBasis: { xs: "100%", sm: "30%" },
            }}
          >
            <Checkbox
              checked={includedFields.salary}
              onChange={handleFieldToggle("salary")}
              size="small"
            />

            <TextField
              fullWidth
              name="salary"
              required={includedFields.salary}
              disabled={!includedFields.salary}
              value={job.jobParams.salary}
              placeholder={"1000"}
              error={!!errors.salary}
              helperText={errors.salary ?? ""}
              label={t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.BUDGET.LABEL")}
              onChange={handleTextFieldChange}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Select
                        name="currency"
                        disableUnderline
                        variant="standard"
                        value={job.jobParams.currency}
                        onChange={onSelectChange}
                      >
                        {currencies.map((cur) => (
                          <MenuItem key={cur} value={cur}>
                            {cur}
                          </MenuItem>
                        ))}
                      </Select>
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">/month</InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          {/* Seniority Level Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexBasis: { xs: "100%", sm: "30%" },
            }}
          >
            <Checkbox
              checked={includedFields.seniority}
              onChange={handleFieldToggle("seniority")}
              size="small"
            />
            <FormControl fullWidth>
              <InputLabel
                id="seniority-select-label"
                shrink
                required={includedFields.seniority}
              >
                {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.SENIORITY.LABEL")}
              </InputLabel>
              <Select
                displayEmpty
                name="seniority"
                variant="outlined"
                id="seniority-select"
                value={job.jobParams.seniority}
                required={includedFields.seniority}
                disabled={!includedFields.seniority}
                label="Seniority Level"
                labelId="seniority-select-label"
                onChange={onSelectChange}
              >
                {seniorityLevels.map((level) => (
                  <MenuItem key={level} value={level}>
                    {level}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Location Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexBasis: { xs: "100%", sm: "30%" },
            }}
          >
            <Checkbox
              checked={includedFields.location}
              onChange={handleFieldToggle("location")}
              size="small"
            />
            <TextField
              fullWidth
              name="location"
              required={includedFields.location}
              disabled={!includedFields.location}
              value={job.jobParams.location}
              error={!!errors.location}
              placeholder={t(
                "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.LOCATION.PLACEHOLDER"
              )}
              helperText={errors.location ?? ""}
              label={t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.LOCATION.LABEL")}
              onChange={handleTextFieldChange}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
            />
          </Box>

          {/* Timezone Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexBasis: { xs: "100%", sm: "30%" },
            }}
          >
            <Checkbox
              checked={includedFields.timezone}
              onChange={handleFieldToggle("timezone")}
              size="small"
            />
            <FormControl fullWidth>
              <InputLabel
                id="timezone-select-label"
                shrink
                required={includedFields.timezone}
              >
                {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.LABEL")}
              </InputLabel>
              <Select
                displayEmpty
                required={includedFields.timezone}
                disabled={!includedFields.timezone}
                name="timezone"
                label="Timezone"
                variant="outlined"
                id="timezone-select"
                value={job.jobParams.timezone}
                labelId="timezone-select-label"
                onChange={onSelectChange}
              >
                {timezones.map((tz) => (
                  <MenuItem key={tz} value={tz}>
                    {tz}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" component="h2" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.TITLE")}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 12 }}>
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="body1" gutterBottom sx={{ mb: 4 }}>
                {t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.LABEL"
                )}
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel
                      id="interviewLanguage-select-label"
                      required={true}
                      shrink
                    >
                      {t(
                        "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.LABEL"
                      )}
                    </InputLabel>
                    <Select
                      displayEmpty
                      name="interviewProcess.interviewLanguage"
                      variant="outlined"
                      id="interviewLanguage-select"
                      value={job.jobParams.interviewProcess.interviewLanguage}
                      required={true}
                      disabled={false}
                      label="Interview Language"
                      labelId="interviewLanguage-select-label"
                      onChange={onInterviewLanguageSelectChange}
                    >
                      {Languages.map((lang) => {
                        const optionKey = `DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.OPTIONS.${lang.value.toUpperCase()}`;

                        return (
                          <MenuItem key={lang.value} value={lang.value}>
                            {t(optionKey as any)}
                          </MenuItem>
                        );
                      })}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 8 }}>
                  <Alert severity="error" sx={{ gap: 2 }}>
                    <AlertTitle>
                      {t(
                        "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.ALERT_HEADER"
                      )}
                    </AlertTitle>
                    <Typography>
                      {t(
                        "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.ALERT_TITLE"
                      )}
                    </Typography>
                    <Typography>
                      {t(
                        "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.INTERVIEW_LANGUAGE.ALERT_TEXT"
                      )}
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="body1" gutterBottom>
                {t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS.TITLE"
                )}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                gutterBottom
                sx={{ mb: 4 }}
              >
                {t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS.SUBTITLE"
                )}
              </Typography>

              <Stack spacing={2}>
                {job.jobParams.interviewProcess.questions.map(
                  (question, index) => (
                    <Box
                      key={index}
                      sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}
                    >
                      <TextField
                        required
                        fullWidth
                        name={`interviewProcess.questions-${index}`}
                        value={question}
                        error={!!errors.interviewProcess}
                        sx={{ my: 1 }}
                        helperText={errors.interviewProcess ?? ""}
                        label={t(
                          "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS.QUESTION.LABEL"
                        )}
                        placeholder={t(
                          "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS.QUESTION.PLACEHOLDER"
                        )}
                        slotProps={{
                          inputLabel: {
                            shrink: true,
                          },
                        }}
                        onChange={(e) =>
                          handleQuestionChange(index, e.target.value)
                        }
                      />
                      <IconButton
                        color="error"
                        sx={{ mt: 1 }}
                        disabled={
                          job.jobParams.interviewProcess.questions.length === 1
                        }
                        onClick={() => handleRemoveQuestion(index)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  )
                )}

                <Button
                  startIcon={<AddIcon />}
                  onClick={handleAddQuestion}
                  variant="outlined"
                  sx={{ alignSelf: "flex-start" }}
                >
                  {t(
                    "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS.ADD_QUESTION"
                  )}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="body1" gutterBottom sx={{ mb: 4 }}>
                {t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.TRANSCRIPT.LABEL"
                )}
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={6}
                maxRows={18}
                value={job.jobParams.interviewProcess.transcript}
                name="interviewProcess.transcript"
                label={t(
                  "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.TRANSCRIPT.LABEL"
                )}
                error={!!errors.interviewProcess}
                helperText={errors.interviewProcess ?? ""}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                onChange={handleTextFieldChange}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {errors.submit && (
        <Typography color="error" mt={2}>
          {errors.submit}
        </Typography>
      )}

      <Button
        fullWidth
        type="submit"
        color="primary"
        sx={{ mt: 4 }}
        variant="contained"
        disabled={submitting}
      >
        {mode === JobPageMode.CREATE
          ? t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.SUBMIT.POST_NEW_JOB")
          : t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.SUBMIT.UPDATE_JOB")}
      </Button>
    </Box>
  );
};

export default DashboardJobPageContent;
