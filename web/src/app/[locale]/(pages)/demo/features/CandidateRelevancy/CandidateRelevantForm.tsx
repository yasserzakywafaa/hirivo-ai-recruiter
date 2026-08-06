"use client";

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Grid,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import React, { KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

import { CheckCircleOutline } from "@mui/icons-material";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import { useDemoContext } from "../../store/Provider";

interface CandidateRelevantFormProps {
  isFetching: boolean;
}

const CandidateRelevantForm = (props: CandidateRelevantFormProps) => {
  const locale = useLocale();
  const t = useTranslations();
  const {
    store: {
      state: {
        stepper: { isFirstStep },
        candidateRelevancy: { isRelevant, relevancyReason, relevantCandidate },
      },
      setRelevantCandidateInfo,
      goToPrevStep,
    },
    manager: { handleSubmitRelevantCandidateForm },
  } = useDemoContext();

  const isFormHasErrors = (): boolean => {
    return (
      !relevantCandidate.noticePeriod.length ||
      !relevantCandidate.expectedSalary.length ||
      !relevantCandidate.timeZone.length ||
      !relevantCandidate.workMode.length
    );
  };

  const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setRelevantCandidateInfo(name, value);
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
      await handleSubmitRelevantCandidateForm(relevantCandidate, locale);
    } catch (error) {
      Notify({
        content: `${error}`,
        type: "error",
      });
    }
  };

  const handleNumericKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "Tab",
      "Escape",
      "Enter",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ];

    if (
      allowedKeys.includes(e.key) ||
      (e.key === "a" && (e.ctrlKey || e.metaKey)) || // Select All
      (e.key === "c" && (e.ctrlKey || e.metaKey)) || // Copy
      (e.key === "v" && (e.ctrlKey || e.metaKey)) || // Paste (note: content of paste not checked here)
      (e.key === "x" && (e.ctrlKey || e.metaKey)) // Cut
    ) {
      return; // Don't prevent default
    }

    // Prevent default if key is not a digit
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <Box sx={{ mt: 2, p: 2 }}>
      {relevancyReason && (
        <Alert
          sx={{ mb: 3 }}
          severity="success"
          icon={<CheckCircleOutline fontSize="inherit" />}
        >
          <AlertTitle>
            {isRelevant &&
              t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.ALERT_TITLE")}
          </AlertTitle>
          {relevancyReason}
        </Alert>
      )}

      <Box component="form" sx={{ mt: 1 }} onSubmit={handleOnFormSubmit}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              fullWidth
              required
              type="number"
              name="noticePeriod"
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.FIELD_NOTICE_PERIOD.LABEL"
              )}
              disabled={props.isFetching}
              placeholder="1"
              slotProps={{
                htmlInput: {
                  min: 1,
                  max: 4,
                  pattern: "[0-9]*",
                  inputMode: "numeric",
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">weeks</InputAdornment>
                  ),
                },
                inputLabel: {
                  shrink: true,
                },
              }}
              onChange={handleOnChange}
              onKeyDown={handleNumericKeyDown}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              fullWidth
              required
              type="number"
              name="expectedSalary"
              placeholder="4000"
              disabled={props.isFetching}
              slotProps={{
                htmlInput: {
                  min: 500,
                  max: 10000,
                  pattern: "[0-9]*",
                  inputMode: "numeric",
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">€</InputAdornment>
                  ),
                },
                inputLabel: {
                  shrink: true,
                },
              }}
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.FIELD_EXPECTED_SALARY.LABEL"
              )}
              onChange={handleOnChange}
              onKeyDown={handleNumericKeyDown}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              fullWidth
              required
              name="timeZone"
              placeholder="GMT+2, PST"
              disabled={props.isFetching}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.FIELD_TIME_ZONE.LABEL"
              )}
              onChange={handleOnChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              fullWidth
              required
              name="workMode"
              disabled={props.isFetching}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              label={t(
                "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.FIELD_WORK_MODE.LABEL"
              )}
              placeholder={t(
                "DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.FIELD_WORK_MODE.LABEL"
              )}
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
            variant="outlined"
            onClick={goToPrevStep}
            disabled={isFirstStep}
          >
            {t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.BACK")}
          </Button>

          <Button
            type="submit"
            variant="contained"
            loading={props.isFetching}
            loadingIndicator={<LoaderLogoDots />}
          >
            {t("DEMO.COMPONENTS.CANDIDATE_RELEVANCY.RELEVANCY.FORM.NEXT")}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default CandidateRelevantForm;
