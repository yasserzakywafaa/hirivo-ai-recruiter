"use client";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  CancelRounded,
  LockRounded,
  PersonRounded,
  SaveRounded,
  VerifiedRounded,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import React, { useEffect, useState } from "react";

import FileUpload from "@/src/components/shared/FileUpload/FileUpload";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { useDashboardProfileContext } from "../store/Provider";
import { useTranslations } from "next-intl";

const ReadOnlyField: React.FC<{
  label: string;
  value: string;
  icon?: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "info" | "warning" | "error";
  helperText?: string;
}> = ({ label, value, icon, color = "primary", helperText }) => {
  const theme = useTheme();

  return (
    <Paper
      sx={{
        p: 2,
        border: `1px solid ${alpha(theme.palette[color].main, 0.2)}`,
        backgroundColor: alpha(theme.palette[color].main, 0.05),
        borderRadius: 2,
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
        {icon}
        <Typography
          variant="subtitle2"
          color={`${color}.main`}
          fontWeight="medium"
        >
          {label}
        </Typography>
      </Box>
      <Typography variant="body1" fontWeight="600" color="text.primary">
        {value}
      </Typography>
      {helperText && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 0.5, display: "block" }}
        >
          {helperText}
        </Typography>
      )}
    </Paper>
  );
};

const UserDetailsForm = () => {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    store: {
      state: {
        user,
        errors,
        isFetching,
        isChangingPassword,
        isDirty,
        formData,
        passwordData,
        profilePicturePreviewUrl,
      },
      clearError,
      setFormData,
      setPasswordData,
      setIsDirty,
      setIsEditMode,
      setProfilePicturePreviewUrl,
      setSelectedProfilePictureFile,
    },
    manager: {
      handleSaveUserProfile,
      handleValidateForm,
      handleProfilePictureUpload,
      handleChangePassword,
    },
  } = useDashboardProfileContext();
  const t = useTranslations("DASHBOARD.PAGES.PROFILE.EDIT_PROFILE");

  if (!user) {
    return null;
  }

  const handleInputChange =
    (field: keyof typeof user) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;

      if (field === "name") {
        return;
      }

      setFormData({ ...formData, [field]: value });
      setIsDirty(true);

      if (errors[field as string]) {
        clearError(field as string);
      }
    };

  const handlePasswordChange =
    (field: "newPassword" | "confirmPassword") =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setPasswordData({ ...passwordData, [field]: value });

      if (errors[field]) {
        clearError(field);
      }
    };

  const handleNameChange =
    (nameField: "givenName" | "familyName") =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;

      if (nameField === "givenName") {
        setFormData({
          ...formData,
          name: { ...formData.name, givenName: value },
        });
        setIsDirty(true);
        if (errors.firstName) {
          clearError("firstName");
        }
      } else {
        setFormData({
          ...formData,
          name: { ...formData.name, familyName: value },
        });
        setIsDirty(true);
        if (errors.lastName) {
          clearError("lastName");
        }
      }
    };

  const handleSave = async () => {
    const isFormValid = handleValidateForm();
    if (isFormValid) {
      await handleSaveUserProfile();
    }
  };

  const handlePasswordSave = async () => {
    await handleChangePassword();
  };

  const handleToggleNewPasswordVisibility = () => {
    setShowNewPassword(!showNewPassword);
  };

  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleCancel = () => {
    setIsDirty(false);
    setIsEditMode(false);
    setSelectedProfilePictureFile(null);
    setProfilePicturePreviewUrl(null);
    setFormData({
      name: user.name,
      email: user.email,
      location: user.location || "",
      timezone: user.timezone || "",
    });
  };

  const handleFileRejected = (reason: string) => {
    console.error("File rejected:", reason);
  };

  useEffect(() => {
    // Cleanup preview URL when component unmounts
    return () => {
      if (profilePicturePreviewUrl) {
        URL.revokeObjectURL(profilePicturePreviewUrl);
      }
    };
  }, [profilePicturePreviewUrl]);

  return (
    <>
      {/* Profile Picture */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            {t("PROFILE_PICTURE_UPLOAD.TITLE")}
          </Typography>

          <Grid
            container
            spacing={3}
            justifyContent="space-between"
            alignItems="center"
          >
            {/* File Upload */}
            <Grid size={{ xs: 12, md: 6 }}>
              <FileUpload
                acceptedExtensions={[".jpg", ".jpeg", ".png", ".webp"]}
                acceptedMimeTypes={["image/jpeg", "image/png", "image/webp"]}
                maxFileSize={5 * 1024 * 1024} // 5MB
                mainText={t("PROFILE_PICTURE_UPLOAD.MAIN_TEXT")}
                secondaryText={t("PROFILE_PICTURE_UPLOAD.SECONDARY_TEXT")}
                fileTypeRestrictionsText={t(
                  "PROFILE_PICTURE_UPLOAD.FILE_TYPE_RESTRICTIONS_TEXT"
                )}
                onFileAccepted={handleProfilePictureUpload}
                onFileRejected={handleFileRejected}
              />
            </Grid>

            {/* Preview New Picture */}
            <Grid
              display="flex"
              justifyContent="center"
              size={{ xs: 12, md: 6 }}
            >
              <Avatar
                src={profilePicturePreviewUrl || user.picture || ""}
                variant="square"
                alt="Profile Picture"
                sx={{
                  width: 150,
                  height: 150,
                  border: "1px solid var(--primary-color)",
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* User Details Form */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            {t("FORM.TITLE")}
          </Typography>

          <Stack spacing={4}>
            {/* Personal Information */}
            <Box>
              <Typography variant="h6" gutterBottom color="primary">
                {t("FORM.PERSONAL_INFORMATION")}
              </Typography>
              <Stack spacing={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label={t("FORM.FIRST_NAME")}
                      error={!!errors.firstName}
                      value={formData.name.givenName}
                      helperText={errors.firstName}
                      onChange={handleNameChange("givenName")}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label={t("FORM.LAST_NAME")}
                      error={!!errors.lastName}
                      value={formData.name.familyName}
                      helperText={errors.lastName}
                      onChange={handleNameChange("familyName")}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="email"
                      label={t("FORM.EMAIL")}
                      value={formData.email}
                      error={!!errors.email}
                      helperText={errors.email}
                      onChange={handleInputChange("email")}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label={t("FORM.LOCATION")}
                      value={formData.location || ""}
                      placeholder="e.g., New York, NY"
                      onChange={handleInputChange("location")}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label={t("FORM.TIMEZONE")}
                      value={formData.timezone || ""}
                      placeholder="e.g., America/New_York"
                      onChange={handleInputChange("timezone")}
                    />
                  </Grid>
                </Grid>
              </Stack>
            </Box>

            {/* Account Information */}
            <Box>
              <Typography variant="h6" gutterBottom color="primary">
                {t("FORM.ACCOUNT_INFORMATION")}
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={2}>
                <ReadOnlyField
                  label={t("FORM.USER_ID")}
                  value={user.userId}
                  icon={<PersonRounded sx={{ fontSize: 18 }} />}
                  color="info"
                />
                <ReadOnlyField
                  label={t("FORM.ACCOUNT_STATUS")}
                  value={
                    user.status.charAt(0).toUpperCase() + user.status.slice(1)
                  }
                  icon={<VerifiedRounded sx={{ fontSize: 18 }} />}
                  color={user.status === "active" ? "success" : "warning"}
                />
              </Box>
            </Box>

            {/* Action Buttons */}
            <Box
              display="flex"
              justifyContent="flex-end"
              gap={2}
              alignItems="center"
            >
              <Button
                variant="outlined"
                onClick={handleCancel}
                disabled={isFetching}
              >
                <CancelRounded />
                <Typography variant="body2" fontWeight="bold" mx={1}>
                  {t("FORM.CANCEL")}
                </Typography>
              </Button>
              <Button
                variant="contained"
                disabled={!isDirty}
                loading={isFetching}
                loadingIndicator={<LoaderLogoDots />}
                onClick={handleSave}
              >
                <SaveRounded />
                <Typography variant="body2" fontWeight="bold" mx={1}>
                  {t("FORM.SAVE")}
                </Typography>
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Change Password - Only show for non-Google auth users */}
      {!user.isGoogleAuth && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            {/* Change Password */}
            <Box>
              <Typography variant="h6" gutterBottom color="primary">
                {t("FORM.CHANGE_PASSWORD")}
              </Typography>

              <Stack spacing={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      type={showNewPassword ? "text" : "password"}
                      label={t("FORM.NEW_PASSWORD")}
                      value={passwordData.newPassword}
                      error={!!errors.newPassword}
                      disabled={isChangingPassword}
                      helperText={errors.newPassword}
                      onChange={handlePasswordChange("newPassword")}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <Box
                              component="span"
                              onClick={handleToggleNewPasswordVisibility}
                              sx={{
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                color: "text.secondary",
                                mx: 1,
                                "&:hover": {
                                  color: "primary.main",
                                },
                              }}
                            >
                              {showNewPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </Box>
                          ),
                        },
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      type={showConfirmPassword ? "text" : "password"}
                      label={t("FORM.CONFIRM_PASSWORD")}
                      value={passwordData.confirmPassword}
                      error={!!errors.confirmPassword}
                      disabled={isChangingPassword}
                      helperText={errors.confirmPassword}
                      onChange={handlePasswordChange("confirmPassword")}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <Box
                              component="span"
                              onClick={handleToggleConfirmPasswordVisibility}
                              sx={{
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                color: "text.secondary",
                                mx: 1,
                                "&:hover": {
                                  color: "primary.main",
                                },
                              }}
                            >
                              {showConfirmPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </Box>
                          ),
                        },
                      }}
                    />
                  </Grid>
                </Grid>

                <Box display="flex" justifyContent="flex-end">
                  <Button
                    variant="contained"
                    disabled={
                      !passwordData.newPassword ||
                      !passwordData.confirmPassword ||
                      isChangingPassword
                    }
                    loading={isChangingPassword}
                    loadingIndicator={<LoaderLogoDots />}
                    onClick={handlePasswordSave}
                    startIcon={<LockRounded />}
                  >
                    <Typography variant="body2" fontWeight="bold" mx={1}>
                      {t("FORM.SAVE")}
                    </Typography>
                  </Button>
                </Box>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default UserDetailsForm;
