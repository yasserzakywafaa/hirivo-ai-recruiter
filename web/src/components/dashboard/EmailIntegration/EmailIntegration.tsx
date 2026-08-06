"use client";

import {
  Alert,
  Box,
  Card,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import {
  CheckBox,
  LabelImportant,
  LooksOne,
  LooksTwo,
} from "@mui/icons-material";
import React, { useEffect } from "react";

import { DashboardEmailIntegrationProvider } from "./store/state";
import GoogleAuth from "../../shared/SocialLogins/GoogleAuth/GoogleAuth";
import GoogleIcon from "@mui/icons-material/Google";
import LoaderLogo from "../../shared/Loader/LoaderLogo/LoaderLogo";
import { User } from "@/src/lib/types/user";
import { primaryColor } from "@/src/lib/application/shared/themes";
import { useDashboardEmailIntegrationContext } from "./store/Provider";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

const EmailIntegration: React.FC = () => {
  const searchParams = useSearchParams();
  const t = useTranslations("DASHBOARD.PAGES.INTEGRATIONS.EMAIL_INTEGRATION");

  const {
    store: {
      state: { isFetching, GMAIL: gmailIntegration, connection },
      resetIntegration,
      setConnection,
    },
    manager: { handleGetIntegrationStatus },
  } = useDashboardEmailIntegrationContext();

  useEffect(() => {
    handleGetIntegrationStatus();
  }, []);

  const handleGoogleConnectSuccess = async (response: { authUrl: string }) => {
    console.log("🔍 Google connect success 🔍");
  };

  const handleGoogleConnectFailure = async (error: any) => {
    console.log("🔍 Google connect failure 🔍", { error });
  };

  const handleGoogleDisconnectSuccess = async (response: User) => {
    console.log("🔍 Google disconnect success 🔍");
    resetIntegration(DashboardEmailIntegrationProvider.GMAIL);
    setConnection(
      DashboardEmailIntegrationProvider.GMAIL,
      {
        status: "success",
        text: t("CONNECTION_STATUS.DISCONNECTED_SUCCESS"),
        isConnected: false,
      },
      "disconnect"
    );
  };

  const handleGoogleDisconnectFailure = async (error: any) => {
    console.log("🔍 Google disconnect failure 🔍");
    setConnection(
      DashboardEmailIntegrationProvider.GMAIL,
      {
        status: "error",
        text: t("CONNECTION_STATUS.DISCONNECTED_ERROR"),
        isConnected: false,
      },
      "disconnect"
    );
  };

  const {
    manager: { handleOAuthCallback },
  } = useDashboardEmailIntegrationContext();

  const handleSearchParamsChange = async () => {
    const gmailConnected = searchParams.get("gmail_connected");
    const email = searchParams.get("email");
    const error = searchParams.get("error");
    const gmailScopeGranted = searchParams.get("gmail_scope_granted");

    if (gmailConnected === "true" && email) {
      await handleOAuthCallback(
        DashboardEmailIntegrationProvider.GMAIL,
        true,
        decodeURIComponent(email)
      );
    } else if (error) {
      await handleOAuthCallback(DashboardEmailIntegrationProvider.GMAIL, false);
    } else if (gmailScopeGranted) {
      await handleOAuthCallback(
        DashboardEmailIntegrationProvider.GMAIL,
        false,
        "",
        gmailScopeGranted
      );
    }
  };

  useEffect(() => {
    handleSearchParamsChange();
  }, [searchParams]);

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", position: "relative" }}>
      {/* Header Section */}
      <Paper elevation={1} sx={{ p: 4, mb: 4, bgcolor: "background.paper" }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Box>
            <Typography variant="h4" component="h2" gutterBottom>
              {t("TITLE")}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t("DESCRIPTION")}
            </Typography>
          </Box>
        </Box>

        {/* Security Notice */}
        <Paper elevation={0} sx={{ p: 3, my: 3, bgcolor: "secondary.main" }}>
          <Typography variant="h6" gutterBottom>
            {t("SECURITY_NOTICE.TITLE")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("SECURITY_NOTICE.DESCRIPTION")}
          </Typography>
        </Paper>

        {connection.GMAIL.status && (
          <Alert
            severity={
              connection.GMAIL.status === "success" ? "success" : "error"
            }
          >
            {connection.GMAIL.text}
          </Alert>
        )}

        {/* Google Integration */}
        <Card
          sx={{
            padding: 3,
            marginTop: 4,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {isFetching && (
            <LoaderLogo
              transparentBackground
              style={{ position: "absolute" }}
            />
          )}

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            width="100%"
            flexWrap="wrap"
            gap={2}
          >
            <Box
              display="flex"
              justifyContent="flex-start"
              alignItems="center"
              width="fit-content"
              flexWrap="wrap"
              gap={2}
            >
              <GoogleIcon sx={{ fontSize: 40, color: primaryColor, mr: 2 }} />

              <Typography variant="h6" component="p">
                <span className="text-underline">{t("GOOGLE.TITLE")}</span>
              </Typography>
            </Box>

            {!gmailIntegration.isConnected ? (
              <GoogleAuth
                withIcon={false}
                withGmailScope={true}
                connectButtonText={t("GOOGLE.CONNECT_BUTTON")}
                onConnectSuccessCallbackFn={handleGoogleConnectSuccess}
                onConnectFailureCallbackFn={handleGoogleConnectFailure}
              />
            ) : (
              <GoogleAuth
                withIcon={false}
                isDisconnectButton
                disconnectButtonText={t("GOOGLE.DISCONNECT_BUTTON")}
                onDisconnectSuccessCallbackFn={handleGoogleDisconnectSuccess}
                onDisconnectFailureCallbackFn={handleGoogleDisconnectFailure}
              />
            )}
          </Box>

          <Box>
            {!gmailIntegration.isConnected ? (
              <>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <LooksOne color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={t("GOOGLE.DISCONNECTED_LIST.ITEM_1")}
                    />
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <LooksTwo color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={t("GOOGLE.DISCONNECTED_LIST.ITEM_2")}
                    />
                  </ListItem>
                </List>

                <Alert
                  severity="info"
                  color="error"
                  sx={{
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{t("GOOGLE.ALERT.TITLE")}</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {t("GOOGLE.ALERT.DESCRIPTION")}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      mb: 1,
                      display: "flex",
                      justifyContent: "flex-start",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    <strong>{t("GOOGLE.ALERT.SECONDARY_DESCRIPTION")}</strong>
                    <CheckBox color="primary" />
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ fontSize: "0.875rem", color: "text.secondary" }}
                  >
                    {t("GOOGLE.ALERT.FOLLOW_UP_DESCRIPTION")}
                  </Typography>
                </Alert>
              </>
            ) : (
              <Box width="fit-content">
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <LabelImportant color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={`Connected as`}
                      secondary={gmailIntegration.connectedEmail}
                      slotProps={{
                        secondary: {
                          sx: {
                            fontWeight: "bold",
                          },
                        },
                      }}
                    />
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <LabelImportant color="primary" />
                    </ListItemIcon>
                    <ListItemText primary={t("GOOGLE.CONNECTED_LIST.ITEM_2")} />
                  </ListItem>
                </List>
              </Box>
            )}
          </Box>
        </Card>
      </Paper>
    </Box>
  );
};

export default EmailIntegration;
