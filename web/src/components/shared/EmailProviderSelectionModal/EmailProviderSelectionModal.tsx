"use client";

import {
  Box,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import { Close, Google } from "@mui/icons-material";
import { Notify, ToastTypes } from "../Notification/Notification";

import { DashboardEmailIntegrationProvider } from "../../dashboard/EmailIntegration/store/state";
import LoaderLogoDots from "../Loader/LoaderLogo/LoaderLogoDots";
import { SupportedLanguages } from "@/src/lib/types/languages";
import { sendInterviewLinkEmail } from "@/src/lib/api/(services)/sendInterviewLinkEmail";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useState } from "react";
import { useTranslations } from "next-intl";

interface EmailProviderSelectionModalProps {
  open: boolean;
  onClose: () => void;
  candidateEmail: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  interviewLink: string;
  companyWebsite?: string;
  interviewLanguage: SupportedLanguages;
  locale: string;
}

const EmailProviderSelectionModal = ({
  open,
  onClose,
  candidateEmail,
  candidateName,
  jobTitle,
  companyName,
  interviewLink,
  companyWebsite,
  interviewLanguage,
  locale,
}: EmailProviderSelectionModalProps) => {
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.GRID.EMAIL_MODAL"
  );
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const [isSending, setIsSending] =
    useState<DashboardEmailIntegrationProvider | null>(null);

  const gmailIntegration = auth.user?.integrations?.GMAIL;

  const hasGmail = gmailIntegration?.isConnected;

  const handleSendEmail = async (
    provider: DashboardEmailIntegrationProvider
  ) => {
    if (!auth.user?._id) {
      Notify({
        content: "User not authenticated",
        type: ToastTypes.Error,
      });
      return;
    }

    const integration = gmailIntegration;

    if (!integration?.isConnected) {
      Notify({
        content: "Gmail is not connected",
        type: ToastTypes.Error,
      });
      return;
    }

    try {
      setIsSending(provider);
      const data = await sendInterviewLinkEmail({
        locale,
        userId: auth.user._id,
        candidateEmail,
        candidateName,
        jobTitle,
        companyName,
        interviewLink,
        companyWebsite,
        integrationAccountName: integration.accountName,
        interviewLanguage,
        provider,
      });

      Notify({
        content: data.message,
        type: ToastTypes.Success,
      });

      onClose();
    } catch (error) {
      console.error(
        `❌ Failed to send interview link email via ${provider}:`,
        error
      );
      Notify({
        content: "Failed to send interview link email via Gmail",
        type: ToastTypes.Error,
      });
    } finally {
      setIsSending(null);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1,
        }}
      >
        <Typography variant="h6">{t("TITLE")}</Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3, position: "relative" }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t("DESCRIPTION")}
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* Gmail Option */}
          {hasGmail && (
            <Card
              variant="outlined"
              sx={{
                p: 2,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                opacity:
                  isSending &&
                  isSending !== DashboardEmailIntegrationProvider.GMAIL
                    ? 0.5
                    : 1,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Google sx={{ fontSize: 32, color: "primary.main" }} />
                <Box>
                  <Typography variant="body1" fontWeight="medium">
                    {t("GMAIL.TITLE")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t("GMAIL.DESCRIPTION")}:{" "}
                    <strong>{gmailIntegration?.connectedEmail}</strong>
                  </Typography>
                </Box>
              </Box>
              <Button
                size="small"
                variant="contained"
                sx={{ my: { xs: 3, md: 0 } }}
                onClick={() =>
                  handleSendEmail(DashboardEmailIntegrationProvider.GMAIL)
                }
                disabled={!!isSending}
                loading={isSending === DashboardEmailIntegrationProvider.GMAIL}
                loadingIndicator={<LoaderLogoDots />}
              >
                {t("SEND_BUTTON")}
              </Button>
            </Card>
          )}

          {/* No providers connected */}
          {!hasGmail && (
            <Box
              sx={{
                p: 3,
                textAlign: "center",
                bgcolor: "error.light",
                borderRadius: 1,
              }}
            >
              <Typography
                variant="body1"
                color="error.main"
                fontWeight="medium"
              >
                {t("NO_PROVIDERS.TITLE")}
              </Typography>
              <Typography variant="body2" color="error.main" sx={{ mt: 1 }}>
                {t("NO_PROVIDERS.DESCRIPTION")}
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default EmailProviderSelectionModal;
