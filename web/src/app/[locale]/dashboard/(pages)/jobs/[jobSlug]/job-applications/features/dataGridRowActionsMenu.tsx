"use client";

import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { Delete, Email, Link, MoreVert, Visibility } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { DashboardJobApplicationsGridFields } from "./dataGridConfig";
import EmailProviderSelectionModal from "@/src/components/shared/EmailProviderSelectionModal/EmailProviderSelectionModal";
import { GridRenderCellParams } from "@mui/x-data-grid";
import { SupportedLanguages } from "@/src/lib/types/languages";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardJobApplicationsContext } from "../store/Provider";
import { useMorphNavigate } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DataGridRowActionsMenu = (params: GridRenderCellParams) => {
  const t = useTranslations("DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS");
  const locale = useLocale();
  const router = useRouter();
  const openPage = useMorphNavigate();
  const {
    manager: { handleDeleteJobApplication },
  } = useDashboardJobApplicationsContext();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedJobApplication, setSelectedJobApplication] =
    useState<DashboardJobApplicationsGridFields | null>(null);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const handleOnClickViewApplication =
    (params: GridRenderCellParams<DashboardJobApplicationsGridFields>) =>
    () => {
      openPage(params.row.path, { name: params.row.fullName });
    };

  const handleOnClickEmailInterviewLink =
    (params: GridRenderCellParams<DashboardJobApplicationsGridFields>) =>
    () => {
      const hasGmail = auth.user?.integrations?.GMAIL?.isConnected;
      const hasOutlook = auth.user?.integrations?.OUTLOOK?.isConnected;

      // If no email providers connected, navigate to integrations
      if (!hasGmail && !hasOutlook) {
        handleNavigateToIntegrations();
        handleMenuClose();
        return;
      }

      // Open modal with job application data
      setSelectedJobApplication(params.row);
      setEmailModalOpen(true);
      handleMenuClose();
    };

  const handleNavigateToIntegrations = () => {
    router.push(routes.dashboard.integrations);
  };

  const handleOnClickDelete =
    (params: GridRenderCellParams<DashboardJobApplicationsGridFields>) =>
    async () => {
      try {
        await handleDeleteJobApplication(params.row.id);
      } catch (error) {
        console.error("❌ Failed to delete job application!", { error });
      }

      handleMenuClose();
    };

  const handleOnClickInterviewLink =
    (params: GridRenderCellParams<DashboardJobApplicationsGridFields>) =>
    async () => {
      const url = routes.jobs.interview(
        params.row.companySlug,
        params.row.jobSlug,
        params.row.id
      );
      window.open(url, "_blank", "noopener,noreferrer");

      handleMenuClose();
    };

  return (
    <Box display="flex" justifyContent="flex-end" gap={1}>
      <IconButton
        size="small"
        color="primary"
        sx={{
          borderRadius: "8px",
          border: "1px solid var(--primary-color)",
        }}
        aria-haspopup="true"
        aria-controls={anchorEl ? "row-actions-menu" : undefined}
        aria-expanded={anchorEl ? "true" : undefined}
        onClick={handleToggleMenu}
      >
        <MoreVert />
      </IconButton>

      <Menu
        id="row-actions-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleToggleMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handleOnClickViewApplication(params)}>
          <Visibility fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("GRID.ACTIONS_MENU.VIEW_APPLICATION")}
          </Typography>
        </MenuItem>

        <MenuItem onClick={handleOnClickInterviewLink(params)}>
          <Link fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("GRID.ACTIONS_MENU.INTERVIEW_LINK")}
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={
            auth.user?.integrations?.GMAIL?.isConnected ||
            auth.user?.integrations?.OUTLOOK?.isConnected
              ? handleOnClickEmailInterviewLink(params)
              : handleNavigateToIntegrations
          }
        >
          <Email fontSize="small" sx={{ mr: 1 }} />
          {!auth.user?.integrations?.GMAIL?.isConnected &&
          !auth.user?.integrations?.OUTLOOK?.isConnected &&
          auth.user?._id ? (
            <Typography
              variant="body2"
              sx={{ fontSize: "14px", color: "error.main" }}
            >
              {t("GRID.ACTIONS_MENU.CONFIGURE_EMAIL_INTEGRATION")}
            </Typography>
          ) : (
            <Typography variant="body2" sx={{ fontSize: "14px" }}>
              {t("GRID.ACTIONS_MENU.EMAIL_INTERVIEW_LINK")}
            </Typography>
          )}
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        <MenuItem
          onClick={handleOnClickDelete(params)}
          sx={{ color: "error.main" }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "14px" }}>
            {t("GRID.ACTIONS_MENU.DELETE")}
          </Typography>
        </MenuItem>
      </Menu>

      {/* Email Provider Selection Modal */}
      {selectedJobApplication && (
        <EmailProviderSelectionModal
          open={emailModalOpen}
          onClose={() => {
            setEmailModalOpen(false);
            setSelectedJobApplication(null);
          }}
          candidateEmail={selectedJobApplication.email}
          candidateName={selectedJobApplication.fullName}
          jobTitle={selectedJobApplication.jobTitle}
          companyName={selectedJobApplication.companyName}
          interviewLink={`${APP_CONSTANTS.URL}/${
            selectedJobApplication.interviewLanguage || SupportedLanguages.en
          }${routes.jobs.interview(
            selectedJobApplication.companySlug,
            selectedJobApplication.jobSlug,
            selectedJobApplication.id
          )}`}
          companyWebsite={selectedJobApplication.companyWebsite}
          interviewLanguage={
            selectedJobApplication.interviewLanguage || SupportedLanguages.en
          }
          locale={locale}
        />
      )}
    </Box>
  );
};

export default DataGridRowActionsMenu;
