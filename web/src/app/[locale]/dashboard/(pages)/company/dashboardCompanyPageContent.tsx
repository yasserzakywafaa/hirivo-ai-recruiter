"use client";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  CalendarMonth,
  Cancel,
  Delete,
  Edit,
  Person,
  Save,
} from "@mui/icons-material";
import React, { useEffect } from "react";

import FileUpload from "@/src/components/shared/FileUpload/FileUpload";
import Grid from "@mui/material/Grid";
import { HexColorPicker } from "react-colorful";
import Image from "next/image";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import { UserRoleEnum } from "@/src/lib/types/user";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardCompanyContext } from "./store/Provider";
import { useTranslations } from "next-intl";

const DashboardCompanyPageContent = () => {
  const t = useTranslations("DASHBOARD.PAGES.COMPANY_PROFILE");
  const {
    store: {
      state: {
        company,
        isFetching,
        isEditing,
        formData,
        updateLoading,
        uploadingLogo,
        logoPreview,
        members,
      },
      setFormData,
      updateFormField,
    },
    manager: {
      setUp,
      handleLogoUpload,
      handleSave,
      handleCancel,
      handleEditToggle,
    },
  } = useDashboardCompanyContext();

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const sortedMembers = [...members].sort(
    (a, b) =>
      new Date(a.companyJoinedAt).getTime() -
      new Date(b.companyJoinedAt).getTime()
  );

  useEffect(() => {
    setUp();
  }, []);

  const handleInputChange =
    (field: keyof typeof formData) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      updateFormField(field, event.target.value);
    };

  const handleColorChange = (color: string) => {
    updateFormField("mainColor", color);
  };

  const clearLogo = () => {
    setFormData({
      ...formData,
      logo: undefined,
    });
  };

  if (!company) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="text.secondary">
          No company found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mx: "auto", p: 3, position: "relative" }}>
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={4}
        mb={3}
      >
        <Typography variant="h3" component="h1" color="primary" gutterBottom>
          {company.name}
        </Typography>

        {!isEditing ? (
          <Button variant="contained" onClick={handleEditToggle} size="large">
            <Edit sx={{ mx: 0.5 }} />
            {t("EDIT")}
          </Button>
        ) : (
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              disabled={updateLoading || uploadingLogo}
            >
              <Cancel sx={{ mx: 0.5 }} />
              {t("CANCEL")}
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              loading={isFetching || updateLoading || uploadingLogo}
              loadingIndicator={<LoaderLogoDots />}
            >
              <Save sx={{ mx: 0.5 }} />
              {t("SAVE_CHANGES")}
            </Button>
          </Stack>
        )}
      </Stack>

      <Box sx={{ position: "relative" }}>
        {isFetching && (
          <LoaderLogo style={{ position: "absolute", opacity: 0.5 }} />
        )}

        {/* Company Logo Section */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: "flex", alignItems: "center", mb: 4 }}
                >
                  {t("COMPANY_LOGO")}
                </Typography>

                <Stack direction="row" alignItems="center" spacing={3}>
                  {company.logo &&
                    !logoPreview &&
                    formData.logo !== undefined && (
                      <Box sx={{ position: "relative" }}>
                        <Image
                          src={company.logo || ""}
                          alt={company.name}
                          width={100}
                          height={100}
                          style={{
                            borderRadius: 8,
                            objectFit: "contain",
                            width: "200px",
                            height: "200px",
                          }}
                        />
                        {isEditing && (
                          <IconButton
                            size="small"
                            sx={{
                              position: "absolute",
                              top: -8,
                              right: -8,
                              backgroundColor: "background.paper",
                              border: 1,
                              borderColor: "divider",
                            }}
                            onClick={clearLogo}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    )}

                  {logoPreview && (
                    <Image
                      src={logoPreview}
                      alt={company.name}
                      width={100}
                      height={100}
                      style={{
                        borderRadius: 8,
                        objectFit: "contain",
                        width: "200px",
                        height: "200px",
                      }}
                    />
                  )}

                  {!logoPreview && formData.logo === undefined && (
                    <Avatar sx={{ width: 100, height: 100, fontSize: 32 }}>
                      {company.name.charAt(0).toUpperCase()}
                    </Avatar>
                  )}

                  {isEditing && (
                    <FileUpload
                      acceptedMimeTypes={[
                        "image/jpeg",
                        "image/png",
                        "image/gif",
                        "image/webp",
                      ]}
                      maxFileSize={5 * 1024 * 1024} // 5MB in bytes
                      onFileRejected={() => {
                        alert(
                          "Please upload a valid image file (JPEG, PNG, GIF, or WebP)"
                        );
                      }}
                      onFileAccepted={handleLogoUpload}
                    />
                  )}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Typography variant="h6" gutterBottom marginBottom={4}>
                  {t("MAIN_COLOR")}
                </Typography>

                <Stack style={{ width: "100%" }}>
                  <HexColorPicker
                    color={formData.mainColor}
                    style={{ width: "100%" }}
                    onChange={handleColorChange}
                  />

                  {isEditing ? (
                    <TextField
                      fullWidth
                      sx={{ mt: 2, fontSize: "1.2rem", fontWeight: "bold" }}
                      value={formData.mainColor}
                      onChange={handleInputChange("mainColor")}
                      disabled={!isEditing || isFetching || updateLoading}
                    />
                  ) : (
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      marginTop={2}
                    >
                      {formData.mainColor}
                    </Typography>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Company Information */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom marginBottom={4}>
              {t("COMPANY_DETAILS")}
            </Typography>

            <Grid container spacing={3}>
              {/* Company Name */}
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  label={t("NAME")}
                  value={formData.name || ""}
                  onChange={handleInputChange("name")}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isEditing || isFetching || updateLoading}
                />
              </Grid>

              {/* Company Slug */}
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  label={t("SLUG")}
                  value={formData.slug || ""}
                  onChange={handleInputChange("slug")}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isEditing || isFetching || updateLoading}
                />
              </Grid>

              {/* Website */}
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  label={t("WEBSITE")}
                  value={formData.website || ""}
                  onChange={handleInputChange("website")}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isEditing || isFetching || updateLoading}
                  placeholder="https://example.com"
                />
              </Grid>

              {/* Description */}
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label={t("DESCRIPTION")}
                  value={formData.description || ""}
                  onChange={handleInputChange("description")}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isEditing || isFetching || updateLoading}
                  placeholder={t("DESCRIPTION_PLACEHOLDER")}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Company Members */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom marginBottom={4}>
              Company Members
            </Typography>

            <Stack spacing={2}>
              {sortedMembers.length > 0 ? (
                <List sx={{ width: "100%" }}>
                  {sortedMembers.map((member) => (
                    <ListItem
                      key={member._id}
                      sx={{
                        flexDirection: "row",
                        gap: 2,
                        mb: 4,
                        px: 0,
                      }}
                    >
                      <ListItemAvatar sx={{ minWidth: "auto" }}>
                        <Avatar
                          src={member.picture}
                          alt={`${member.name?.givenName} ${member.name?.familyName}`}
                          sx={{ width: 48, height: 48 }}
                        >
                          <Person />
                        </Avatar>
                      </ListItemAvatar>

                      <Stack
                        direction="column"
                        alignItems="flex-start"
                        spacing={1}
                      >
                        <Typography variant="body2" fontWeight="medium">
                          {`${member.name?.givenName} ${member.name?.familyName}`}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {member.email}
                        </Typography>

                        <Stack direction="row" flexWrap="wrap" gap={2}>
                          <Chip
                            label={member.roles
                              .map((role) =>
                                role.replace("_", " ").toUpperCase()
                              )
                              .join(", ")}
                            size="small"
                            color={
                              member.roles.includes(UserRoleEnum.company_admin)
                                ? "primary"
                                : "secondary"
                            }
                            sx={{
                              fontSize: "0.75rem",
                              height: 24,
                              width: "fit-content",
                            }}
                          />

                          <Chip
                            label={new Date(
                              member.companyJoinedAt
                            ).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            size="small"
                            icon={<CalendarMonth />}
                            sx={{
                              fontSize: "0.75rem",
                              height: 24,
                              width: "fit-content",
                            }}
                          />
                        </Stack>
                      </Stack>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <List sx={{ width: "100%" }}>
                  <ListItem
                    sx={{
                      flexDirection: "row",
                      alignItems: "flex-start",
                      gap: 2,
                      py: 2,
                      px: 0,
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: "auto" }}>
                      <Avatar
                        src={auth.user?.picture}
                        alt={`${auth.user?.name?.givenName} ${auth.user?.name?.familyName}`}
                        sx={{ width: 48, height: 48 }}
                      >
                        <Person />
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText sx={{ margin: 0 }}>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {`${auth.user?.name?.givenName} ${auth.user?.name?.familyName}`}
                      </Typography>

                      <Box sx={{ mt: 0.5 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          {auth.user?.email}
                        </Typography>
                        <Chip
                          label={
                            auth.user?.roles &&
                            auth.user?.roles
                              .map((role) =>
                                role.replace("_", " ").toUpperCase()
                              )
                              .join(", ")
                          }
                          size="small"
                          color={
                            auth.user?.roles &&
                            auth.user?.roles.includes(
                              UserRoleEnum.company_admin
                            )
                              ? "primary"
                              : "secondary"
                          }
                          sx={{
                            fontSize: "0.75rem",
                            height: 24,
                          }}
                        />
                      </Box>
                    </ListItemText>
                  </ListItem>
                </List>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default DashboardCompanyPageContent;
