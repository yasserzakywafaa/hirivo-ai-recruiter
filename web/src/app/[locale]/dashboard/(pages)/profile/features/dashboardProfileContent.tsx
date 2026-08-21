"use client";

import {
  AccessTimeRounded,
  BadgeRounded,
  CalendarTodayRounded,
  EditRounded,
  EmailRounded,
  LocationOnRounded,
  PersonOutlined,
  VerifiedRounded,
  WorkspacePremiumRounded,
} from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import React, { useEffect } from "react";

import UserDetailsForm from "./UserDetailsForm";
import SettingsMenuButton from "@/src/components/shared/SettingsMenuButton";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { formatDate } from "@/src/lib/utils/formatDate";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardProfileContext } from "../store/Provider";
import { useTranslations } from "next-intl";
import {
  getUserAvatarInitials,
  getUserFullName,
} from "@/src/lib/utils/getUserDisplayName";

const DashboardProfileContent = () => {
  const t = useTranslations("DASHBOARD.PAGES.PROFILE");
  const tCommon = useTranslations("COMMON");
  const theme = useTheme();
  const {
    store: {
      state: { user, isEditMode },
      setIsEditMode,
    },
    manager: { handleLoadUserProfile: loadUserProfile },
  } = useDashboardProfileContext();

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const handleToggleEditMode = (value: boolean) => () => {
    setIsEditMode(value);
  };

  useEffect(() => {
    if (auth.user) {
      loadUserProfile();
    }
  }, [auth.user]);

  if (!user) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <Typography>{t("UNABLE_TO_LOAD")}</Typography>
      </Box>
    );
  }

  const isSocialLoginUser = user.isGoogleAuth || user.isMicrosoftAuth;
  const initials = getUserAvatarInitials(user);
  const fullName = getUserFullName(user, tCommon("ACCOUNT"));

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Profile Header */}
      <Card
        sx={{
          mb: 4,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: "white",
          position: "relative",
          overflow: "visible",
        }}
      >
        <CardContent sx={{ p: 4, pb: 6 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid>
              <Box
                sx={{
                  position: "relative",
                  cursor: isSocialLoginUser ? "default" : "pointer",
                  "&:hover": {
                    opacity: isSocialLoginUser ? 1 : 0.8,
                  },
                }}
                onClick={
                  isSocialLoginUser ? undefined : handleToggleEditMode(true)
                }
              >
                {user.picture ? (
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      border: "4px solid white",
                      boxShadow: theme.shadows[8],
                      fontSize: "3rem",
                    }}
                    alt="User Picture"
                    src={user.picture}
                  />
                ) : (
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      border: "4px solid white",
                      boxShadow: theme.shadows[8],
                      fontSize: "3rem",
                    }}
                  >
                    {initials || (
                      <PersonOutlined sx={{ fontSize: "3rem" }} />
                    )}
                  </Avatar>
                )}
              </Box>
            </Grid>
            <Grid sx={{ flexGrow: 1 }}>
              <Stack spacing={1}>
                {user.isPaidUser && (
                  <Chip
                    icon={<VerifiedRounded color="secondary" />}
                    label={user.subscription?.type}
                    sx={{
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      color: "white",
                      fontWeight: "bold",
                      width: "fit-content",
                    }}
                  />
                )}
                <Typography variant="h3" fontWeight="bold">
                  {fullName}
                </Typography>
              </Stack>
            </Grid>

            {!isEditMode && !isSocialLoginUser && (
              <Button
                variant="contained"
                color="secondary"
                onClick={handleToggleEditMode(true)}
              >
                <EditRounded />
                <Typography variant="body2" fontWeight="bold" mx={1}>
                  {t("EDIT")}
                </Typography>
              </Button>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Profile Content */}
      {isEditMode ? (
        <UserDetailsForm />
      ) : (
        <Stack spacing={3}>
          {/* About Section */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  minHeight: 80,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <EmailRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.primary.main,
                    mb: 2,
                  }}
                />
                <Typography
                  variant="body1"
                  color="primary"
                  fontWeight="bold"
                  sx={{
                    wordBreak: "break-word",
                    lineHeight: 1.2,
                    mb: 1,
                  }}
                >
                  {user.email}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("EMAIL_ADDRESS")}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                  minHeight: 80,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <LocationOnRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.info.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="info.main" fontWeight="bold">
                  {user.location || "Not specified"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("LOCATION")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                  minHeight: 80,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <AccessTimeRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.info.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="info.main" fontWeight="bold">
                  {user.timezone || "Not specified"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("TIMEZONE")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(
                    user.status === "active"
                      ? theme.palette.success.main
                      : theme.palette.warning.main,
                    0.2
                  )}`,
                  minHeight: 80,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <VerifiedRounded
                  sx={{
                    fontSize: 48,
                    color:
                      user.status === "active"
                        ? theme.palette.success.main
                        : theme.palette.warning.main,
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  color={
                    user.status === "active" ? "success.main" : "warning.main"
                  }
                  fontWeight="bold"
                >
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("ACCOUNT_STATUS")}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 0.5 }}>
                {t("PREFERENCES")}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t("PREFERENCES_SUBTITLE")}
              </Typography>
              <SettingsMenuButton />
            </CardContent>
          </Card>

          {/* Account Statistics */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <WorkspacePremiumRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.primary.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h5" color="primary" fontWeight="bold">
                  {user.subscription?.type || "Free"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("ACCOUNT_PLAN")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <BadgeRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.info.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="info.main" fontWeight="bold">
                  {user.roles
                    .map((role) => role.replace("_", " ").toUpperCase())
                    .join(", ")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("ACCOUNT_ROLE")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CalendarTodayRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.warning.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="warning.main" fontWeight="bold">
                  {formatDate(user.createdAt)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("MEMBER_SINCE")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CalendarTodayRounded
                  sx={{
                    fontSize: 48,
                    color: theme.palette.success.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="success.main" fontWeight="bold">
                  {formatDate(user.lastLogin)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("LAST_LOGIN")}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Stack>
      )}
    </Box>
  );
};

export default DashboardProfileContent;
