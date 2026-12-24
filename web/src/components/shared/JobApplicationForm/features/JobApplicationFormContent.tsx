import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ActionButton } from "@yasserzakywafaa/client-core/web/motion";
import { Notify, ToastTypes } from "../../Notification/Notification";
import { useLocale, useTranslations } from "next-intl";
import { useParams, useRouter } from "next/navigation";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ChangeEvent, MouseEvent } from "react";
import FileUpload from "../../FileUpload/FileUpload";
import { checkMinutesConsumption } from "@/src/lib/utils/checkMinutesConsumption";
import { getCompanyAdminUserByCompanyId } from "@/src/lib/api/(services)/company";
import routes from "@/src/lib/application/routes";
import { scrollToTop } from "@/src/lib/utils/scrollTo";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useJobApplicationContext } from "../store/Provider";

const JobApplicationFormContent = ({
  jobId,
  companyId,
}: {
  jobId: string;
  companyId: string;
}) => {
  const params = useParams();
  const router = useRouter();
  const locale = useLocale();
  const hasRightToLeft = locale === "ar";
  const t = useTranslations("PAGES.COMPANY_JOBS.APPLY_FOR_JOB");
  const {
    store: {
      state: { candidate, errors, isSubmitting },
      setIsJobApplicationSubmitted,
    },
    manager: {
      handleInputChange,
      handleFileUpload,
      handleFileRejected,
      handleSubmitApplication,
    },
  } = useJobApplicationContext();
  const {
    store: { state: jobApplicationState },
  } = useJobApplicationContext();
  const {
    store: {
      state: { companyAdminUser },
    },
  } = useApplicationContext();

  const getMinutesConsumptionStatus = async () => {
    if (!companyAdminUser) {
      const fetchedCompanyAdminUser = await getCompanyAdminUserByCompanyId(
        companyId
      );

      return checkMinutesConsumption(fetchedCompanyAdminUser);
    } else {
      return checkMinutesConsumption(companyAdminUser);
    }
  };

  const handleSubmitClick = (event: MouseEvent<HTMLButtonElement>) => {
    // Not valid yet: the browser points out the field.
    if (!event.currentTarget.form?.checkValidity()) return false;
    event.preventDefault();
    return handleSubmit();
  };

  /** False (nothing sent): the button shows no check mark. */
  const handleSubmit = async (): Promise<boolean> => {
    try {
      const minutesConsumptionStatus = await getMinutesConsumptionStatus();
      const jobApplicationId = await handleSubmitApplication(jobId, companyId);

      if (jobApplicationId) {
        Notify({
          type: ToastTypes.Success,
          content: t("FORM.SUBMIT_SUCCESS_MESSAGE"),
        });
        setIsJobApplicationSubmitted(true);
        scrollToTop();

        if (!minutesConsumptionStatus.hasConsumedLimit) {
          router.push(
            routes.jobs.interview(
              params.companySlug as string,
              params.jobSlug as string,
              jobApplicationId
            )
          );
        }
      }
      return !!jobApplicationId;
    } catch (error) {
      Notify({
        type: ToastTypes.Error,
        content: error as string,
      });
      return false;
    }
  };

  const handleOnCancelClick = () => {
    router.push(
      routes.jobs.job(params.companySlug as string, params.jobSlug as string)
    );
  };

  return (
    <Grid size={{ xs: 12, md: 8 }}>
      <Card sx={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {t("TITLE")}
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t("SUBTITLE")}
          </Typography>

          <Box component="form">
            {/* General Information */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
              {t("FORM.GENERAL_INFORMATION.TITLE")}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  type="text"
                  name="firstName"
                  value={candidate.firstName}
                  onChange={handleInputChange}
                  error={!!errors.firstName}
                  helperText={errors.firstName}
                  label={t("FORM.GENERAL_INFORMATION.FIRST_NAME.LABEL")}
                  placeholder={t(
                    "FORM.GENERAL_INFORMATION.FIRST_NAME.PLACEHOLDER"
                  )}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  type="text"
                  name="lastName"
                  value={candidate.lastName}
                  onChange={handleInputChange}
                  error={!!errors.lastName}
                  helperText={errors.lastName}
                  label={t("FORM.GENERAL_INFORMATION.LAST_NAME.LABEL")}
                  placeholder={t(
                    "FORM.GENERAL_INFORMATION.LAST_NAME.PLACEHOLDER"
                  )}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  name="email"
                  type="email"
                  label={t("FORM.GENERAL_INFORMATION.EMAIL.LABEL")}
                  value={candidate.email}
                  onChange={handleInputChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  placeholder={t("FORM.GENERAL_INFORMATION.EMAIL.PLACEHOLDER")}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  name="phone"
                  type="tel"
                  label={t("FORM.GENERAL_INFORMATION.PHONE.LABEL")}
                  value={candidate.phone}
                  onChange={handleInputChange}
                  error={!!errors.phone}
                  helperText={errors.phone}
                  placeholder={t("FORM.GENERAL_INFORMATION.PHONE.PLACEHOLDER")}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  name="expectedSalary"
                  type="number"
                  value={candidate.expectedSalary}
                  placeholder={"1000"}
                  error={!!errors.expectedSalary}
                  helperText={errors.expectedSalary ?? ""}
                  label={t("FORM.GENERAL_INFORMATION.EXPECTED_SALARY.LABEL")}
                  onChange={handleInputChange}
                  dir={hasRightToLeft ? "rtl" : "ltr"}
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
                            value={candidate.currency}
                            onChange={(e) =>
                              handleInputChange(
                                e as ChangeEvent<HTMLInputElement>
                              )
                            }
                          >
                            {APP_CONSTANTS.CURRENCIES.map((cur) => (
                              <MenuItem key={cur} value={cur}>
                                {cur}
                              </MenuItem>
                            ))}
                          </Select>
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          {t(
                            "FORM.GENERAL_INFORMATION.EXPECTED_SALARY.END_ADORNMENT"
                          )}
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Grid>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                name="location"
                label={t("FORM.GENERAL_INFORMATION.LOCATION.LABEL")}
                value={candidate.location}
                onChange={handleInputChange}
                error={!!errors.location}
                helperText={errors.location}
                placeholder={t("FORM.GENERAL_INFORMATION.LOCATION.PLACEHOLDER")}
                fullWidth
                size="medium"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
              />
            </Grid>

            <Divider sx={{ my: 4 }} />

            {/* Resume Upload */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
              {t("FORM.RESUME_UPLOAD")}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12 }}>
                <FileUpload
                  initialFileName={candidate.resume?.name}
                  acceptedExtensions={[".pdf", ".doc", ".docx"]}
                  maxFileSize={5 * 1024 * 1024} // 5MB
                  hasError={!!errors.resume}
                  onFileAccepted={handleFileUpload}
                  onFileRejected={handleFileRejected}
                />
                {errors.resume && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.resume}
                  </Typography>
                )}
              </Grid>

              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <FormLabel sx={{ mb: 1, fontWeight: 500 }}>
                    {t("FORM.COVER_LETTER.TITLE")}
                  </FormLabel>
                  <TextField
                    name="coverLetter"
                    value={candidate.coverLetter}
                    onChange={handleInputChange}
                    multiline
                    rows={6}
                    placeholder={t("FORM.COVER_LETTER.PLACEHOLDER")}
                    fullWidth
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            {/* Additional Information */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
              {t("FORM.ADDITIONAL_INFORMATION.TITLE")}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  name="linkedinUrl"
                  label={t("FORM.ADDITIONAL_INFORMATION.LINKEDIN_URL.LABEL")}
                  value={candidate.linkedinUrl}
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  placeholder={t(
                    "FORM.ADDITIONAL_INFORMATION.LINKEDIN_URL.PLACEHOLDER"
                  )}
                  onChange={handleInputChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  name="portfolioUrl"
                  label={t("FORM.ADDITIONAL_INFORMATION.PORTFOLIO_URL.LABEL")}
                  value={candidate.portfolioUrl}
                  onChange={handleInputChange}
                  placeholder={t(
                    "FORM.ADDITIONAL_INFORMATION.PORTFOLIO_URL.PLACEHOLDER"
                  )}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="date"
                  name="availableStartDate"
                  label={t("FORM.ADDITIONAL_INFORMATION.AVAILABLE_START_DATE")}
                  value={candidate.availableStartDate}
                  onChange={handleInputChange}
                  fullWidth
                  size="medium"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="willingToRelocate"
                      checked={candidate.willingToRelocate}
                      onChange={handleInputChange}
                    />
                  }
                  label={t("FORM.ADDITIONAL_INFORMATION.WILLING_TO_RELOCATE")}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            {/* Terms and Conditions */}
            {/* <Box sx={{ mb: 4 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="agreedToTerms"
                    checked={candidate.agreedToTerms}
                    color={errors.agreedToTerms ? "error" : "primary"}
                    onChange={handleInputChange}
                  />
                }
                label={
                  <Typography variant="body2">
                    {t("FORM.TERMS_AND_CONDITIONS.I_AGREE")}{" "}
                    <Link
                      href={withLocale(routes.termsAndConditions, locale)}
                      target="_blank"
                      color="primary"
                    >
                      {t("FORM.TERMS_AND_CONDITIONS.TERMS_AND_CONDITIONS")}
                    </Link>{" "}
                    {t("FORM.TERMS_AND_CONDITIONS.AND")}{" "}
                    <Link
                      href={withLocale(routes.privacyPolicy, locale)}
                      target="_blank"
                      color="primary"
                    >
                      {t("FORM.TERMS_AND_CONDITIONS.PRIVACY_POLICY")}.
                    </Link>
                  </Typography>
                }
              />
              {errors.agreedToTerms && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ display: "block", mt: 1 }}
                >
                  {errors.agreedToTerms}
                </Typography>
              )}
            </Box> */}

            {/* Submit Button */}
            <Stack
              direction={hasRightToLeft ? "row-reverse" : "row"}
              justifyContent="flex-end"
            >
              <Button
                size="large"
                variant="outlined"
                disabled={isSubmitting}
                onClick={handleOnCancelClick}
              >
                {t("FORM.CANCEL")}
              </Button>

              <ActionButton
                type="submit"
                size="large"
                variant="contained"
                disabled={jobApplicationState.job?.status === "paused"}
                sx={{ marginX: 1 }}
                onClick={handleSubmitClick}
              >
                {t("FORM.SUBMIT")}
              </ActionButton>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default JobApplicationFormContent;
