"use client";

import {
  Alert,
  Box,
  Button,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";

import FileUpload from "@/src/components/shared/FileUpload/FileUpload";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import { prefillResume } from "@/src/lib/utils/prefileResume";
import { useDemoContext } from "../store/Provider";

interface CandidateDetailsProps {
  isFetching: boolean;
}

const CandidateDetails = (props: CandidateDetailsProps) => {
  const locale = useLocale();
  const t = useTranslations();
  const {
    store: {
      state: { candidateInfo },
      // setJobDetailsForm,
      setCandidateInfoForm,
      goToPrevStep,
    },
    manager: { handleSubmitCandidateInfoForm },
  } = useDemoContext();

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setCandidateInfoForm(name, value);
  };

  // const handleJobDetailsChange = (
  //   event: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   const { name, value } = event.target;
  //   setJobDetailsForm(name, value);
  // };

  const handleResumeFileAccepted = (file: File) => {
    console.log("CandidateDetails:>> Resume Accepted:>>>", file);

    setCandidateInfoForm("resume", file);
  };

  const isFormHasErrors = (): boolean => {
    return (
      !candidateInfo.firstName.length ||
      !candidateInfo.lastName.length ||
      !candidateInfo.resume
    );
  };

  const handleOnFormSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    // setIsFormSubmitted(true);

    const form = event.currentTarget;
    const isHtmlValid = form.checkValidity();
    const isCustomLogicValid = !isFormHasErrors();

    if (!isHtmlValid || !isCustomLogicValid) {
      form.reportValidity();
      return;
    }

    try {
      // const interviewId = await handleSubmitJobDetailsForm(jobDetails);
      await handleSubmitCandidateInfoForm(
        // interviewId,
        // jobDetails,
        candidateInfo,
        locale
      );
    } catch (error) {
      Notify({
        content: `${error}`,
        type: "error",
      });
    }
  };

  // Effect to prefill the form for the demo
  useEffect(() => {
    const handlePrefillResume = async () => {
      const sampleResumeFile = await prefillResume(
        "seo_specialist_sample_resume.pdf"
      );

      // Set the fetched file in the context state
      setCandidateInfoForm("resume", sampleResumeFile);
    };

    handlePrefillResume();
  }, []);

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        gap: 2,
        height: "90%",
        display: "flex",
        flexDirection: "column",
        width: { xs: "88%", sm: "90%" },
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {t("DEMO.COMPONENTS.CANDIDATE_DETAILS.TITLE")}
      </Typography>

      <Box component="form" sx={{ mt: 1 }} onSubmit={handleOnFormSubmit}>
        <Grid container spacing={2} alignItems="center" mb={4}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              required
              fullWidth
              name="firstName"
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.FIELD_FIRST_NAME.LABEL"
              )}
              placeholder={t(
                "DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.FIELD_FIRST_NAME.PLACEHOLDER"
              )}
              disabled={props.isFetching}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              onChange={handleInputChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              required
              fullWidth
              name="lastName"
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.FIELD_LAST_NAME.LABEL"
              )}
              placeholder={t(
                "DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.FIELD_LAST_NAME.PLACEHOLDER"
              )}
              disabled={props.isFetching}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              onChange={handleInputChange}
            />
          </Grid>
        </Grid>

        <Grid container spacing={2} justifyContent="center">
          <Alert severity="info">
            {t("DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.ALERT_SAVE_RESUME")}
          </Alert>

          <Grid size={{ xs: 12 }}>
            <FileUpload
              initialFileName={
                candidateInfo.resume instanceof File
                  ? candidateInfo.resume.name
                  : ""
              }
              onFileAccepted={handleResumeFileAccepted}
              acceptedMimeTypes={[
                "application/pdf",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
              ]}
              acceptedExtensions={[".pdf", ".docx"]}
              mainText={t("COMPONENTS.FILE_UPLOADER.MAIN_TEXT")}
              secondaryText={t("COMPONENTS.FILE_UPLOADER.SECONDARY_TEXT")}
              fileTypeRestrictionsText={t(
                "COMPONENTS.FILE_UPLOADER.FILE_TYPE_TEXT"
              )}
              // hasError={isFormSubmitted && !candidateInfo.resume}
              onFileRejected={(reason) => alert(`Resume rejected: ${reason}`)}
            />
          </Grid>
        </Grid>

        <Stack
          spacing={2}
          sx={{ mt: 4 }}
          direction="row"
          justifyContent="flex-end"
        >
          <Button variant="outlined" onClick={goToPrevStep}>
            {t("DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.BACK")}
          </Button>

          <Button
            type="submit"
            variant="contained"
            loading={props.isFetching}
            loadingIndicator={<LoaderLogoDots />}
          >
            {t("DEMO.COMPONENTS.CANDIDATE_DETAILS.FORM.NEXT")}
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
};

export default CandidateDetails;
