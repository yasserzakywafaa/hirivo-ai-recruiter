"use client";

import * as React from "react";

import { Box, MenuItem, Typography } from "@mui/material";
import { RefreshOutlined, Settings } from "@mui/icons-material";

import LanguageSwitcher from "./LanguageSwitcher/LanguageSwitcher";
import Menu from "@mui/material/Menu";
import ThemeSwitcher from "./ThemeSwitcher/ThemeSwitcher";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { primaryColor } from "@/src/lib/application/shared/themes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";
import axiosInstance from "@/src/lib/api/axiosInstance";
import END_POINTS from "@/src/lib/application/shared/endpoints";

export interface SettingsMenuButtonProps {
  children?: React.ReactNode;
}

const SettingsMenuButton = (props: SettingsMenuButtonProps) => {
  const t = useTranslations("SETTINGS");
  const {
    store: {
      state: { themePreference, auth },
    },
    manager: { handleThemePreferenceChange, handleSetAuthInfo },
  } = useApplicationContext();
  const [element, setElement] = React.useState<null | HTMLElement>(null);

  const isOpen = Boolean(element);

  const handleMenuButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setElement(event.currentTarget);
  };

  const handleCloseMenu = () => setElement(null);

  const handleOnRefreshClick = () => {
    window.location.reload();
  };

  const handleOnLanguageChange = async (lang: LocaleCodeEnum) => {
    const user = auth.user;
    if (!auth.isAuthenticated || !user) {
      return;
    }

    try {
      const response = await axiosInstance.patch(
        END_POINTS.AUTH.UPDATE_USER(user._id),
        {
          preferences: {
            languagePreference: lang,
          },
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      handleSetAuthInfo({
        isAuthenticated: true,
        user: response.data.results,
      });
    } catch (error) {
      console.error("Failed to persist language preference:", error);
    }
  };

  const buttonHoverStylePrimary = {
    "&:hover": {
      "& .MuiTypography-root": {
        color: primaryColor,
      },
      "& .MuiSvgIcon-root": {
        color: primaryColor,
      },
    },
  };

  return (
    <>
      <Box
        id="settings-button"
        aria-haspopup="true"
        aria-expanded={isOpen ? "true" : undefined}
        aria-controls={isOpen ? "settings-menu" : undefined}
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
        }}
        onClick={handleMenuButtonClick}
      >
        <Settings fontSize="medium" color="secondary" />
        {props.children}
      </Box>

      <Menu
        open={isOpen}
        anchorEl={element}
        disableScrollLock
        id="settings-menu"
        slotProps={{ list: { "aria-labelledby": "settings-button" } }}
        variant="menu"
        onClose={handleCloseMenu}
      >
        <ThemeSwitcher
          value={themePreference}
          onChange={handleThemePreferenceChange}
          accentColor={primaryColor}
        />

        <LanguageSwitcher
          styles={{ ...buttonHoverStylePrimary }}
          onLanguageChange={handleOnLanguageChange}
        />

        <MenuItem
          sx={{ ...buttonHoverStylePrimary }}
          onClick={handleOnRefreshClick}
        >
          <RefreshOutlined fontSize="medium" color="secondary" sx={{ mr: 1 }} />
          <Typography variant="body1">{t("REFRESH_APP")}</Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default SettingsMenuButton;
