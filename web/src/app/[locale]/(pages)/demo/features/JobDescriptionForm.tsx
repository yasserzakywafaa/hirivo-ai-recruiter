import {
  Box,
  Button,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";

import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import { useDemoContext } from "../store/Provider";

interface JobDescriptionProps {
  isFetching: boolean;
}

const JobDescriptionForm = (props: JobDescriptionProps) => {
  const locale = useLocale();
  const t = useTranslations();
  const {
    store: {
      state: { jobDetails },
      setJobDetailsForm,
    },
    manager: { handleSubmitJobDetailsForm },
  } = useDemoContext();

  const isFormHasErrors = (): boolean => {
    return !jobDetails.jobTitle.length || !jobDetails.jobDescription.length;
  };

  const handleOnFormSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const form = event.currentTarget;
    const isHtmlValid = form.checkValidity();
    const isCustomLogicValid = !isFormHasErrors();

    if (!isHtmlValid || !isCustomLogicValid) {
      form.reportValidity();
      return;
    }

    try {
      await handleSubmitJobDetailsForm(jobDetails, locale);
    } catch (error) {
      Notify({
        content: `${error}`,
        type: "error",
      });
    }
  };

  const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setJobDetailsForm(name, value);
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        height: "90%",
        width: { xs: "88%", sm: "90%" },
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {t("DEMO.COMPONENTS.JOB_DETAILS.TITLE")}
      </Typography>

      <Box
        component="form"
        sx={{
          mt: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
        }}
        onSubmit={handleOnFormSubmit}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 12 }}>
            <TextField
              required
              fullWidth
              name="jobTitle"
              label={t(
                "DEMO.COMPONENTS.JOB_DETAILS.FORM.FIELD_JOB_TITLE.LABEL"
              )}
              disabled={props.isFetching}
              placeholder={t(
                "DEMO.COMPONENTS.JOB_DETAILS.FORM.FIELD_JOB_TITLE.PLACEHOLDER"
              )}
              defaultValue={jobDetails.jobTitle}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              onChange={handleOnChange}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 12 }}>
            <TextField
              required
              fullWidth
              multiline
              rows={6}
              name="jobDescription"
              disabled={props.isFetching}
              defaultValue={jobDetails.jobDescription}
              label={t(
                "DEMO.COMPONENTS.JOB_DETAILS.FORM.FIELD_JOB_DESCRIPTION.LABEL"
              )}
              placeholder={t(
                "DEMO.COMPONENTS.JOB_DETAILS.FORM.FIELD_JOB_DESCRIPTION.PLACEHOLDER"
              )}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              onChange={handleOnChange}
            />
          </Grid>
        </Grid>

        <Stack
          spacing={2}
          sx={{ mt: 4 }}
          direction="row"
          justifyContent="flex-end"
        >
          <Button
            type="submit"
            variant="contained"
            loading={props.isFetching}
            loadingIndicator={<LoaderLogoDots />}
          >
            {t("DEMO.COMPONENTS.JOB_DETAILS.FORM.NEXT")}
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
};

export default JobDescriptionForm;
