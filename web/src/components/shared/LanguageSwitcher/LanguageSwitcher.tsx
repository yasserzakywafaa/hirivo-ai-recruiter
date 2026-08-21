"use client";

import {
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  SxProps,
  Theme,
  Typography,
} from "@mui/material";
import { useLocale } from "next-intl";
import { useState } from "react";

import { LANGUAGE_OPTIONS } from "@yasserzakywafaa/client-core/web/language-options";
import { useChangeLocale } from "@/src/lib/i18n/useChangeLocale";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";

export interface LanguageSwitcherProps {
  onLanguageChange?: (lang: LocaleCodeEnum) => void | Promise<void>;
  styles?: SxProps<Theme>;
  /** Render as a dashboard sidebar list row instead of a settings menu item. */
  variant?: "menu" | "list";
}

const flagTriggerSx = {
  width: 18,
  objectFit: "cover",
  borderRadius: 0.5,
  mr: 1.5,
} as const;

const LanguageSwitcher = ({
  onLanguageChange,
  styles,
  variant = "menu",
}: LanguageSwitcherProps) => {
  const locale = useLocale() as LocaleCodeEnum;
  const changeLocale = useChangeLocale();
  const hasRTL = useLocalDirection();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const currentOption =
    LANGUAGE_OPTIONS.find((option) => option.value === locale) ??
    LANGUAGE_OPTIONS[0]!;
  const currentLabel = currentOption.label;

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = async (lang: LocaleCodeEnum) => {
    changeLocale(lang);

    if (onLanguageChange) {
      try {
        await onLanguageChange(lang);
      } catch (error) {
        console.error("Failed to persist language preference", error);
      }
    }

    handleClose();
  };

  const languageMenu = (
    <Menu
      id="language-menu"
      anchorEl={anchorEl}
      open={open}
      onClose={handleClose}
      slotProps={{ list: { "aria-labelledby": "language-button" } }}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
    >
      {LANGUAGE_OPTIONS.map((opt) => (
        <MenuItem
          key={opt.value}
          onClick={() => handleSelect(opt.value as LocaleCodeEnum)}
          selected={locale === opt.value}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            minHeight: 40,
          }}
        >
          <Box
            component="span"
            sx={{
              width: 28,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <img
              src={opt.image}
              alt={opt.label}
              style={{
                width: 20,
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>
          <Typography variant="body2" component="span" sx={{ flex: "1 1 auto" }}>
            {opt.label}
          </Typography>
        </MenuItem>
      ))}
    </Menu>
  );

  if (variant === "list") {
    return (
      <>
        <ListItem disablePadding sx={{ display: "block" }}>
          <ListItemButton onClick={handleOpen}>
            <ListItemIcon sx={{ color: "unset", minWidth: 45 }}>
              <Box
                component="img"
                src={currentOption.image}
                alt={currentLabel}
                sx={{
                  width: 18,
                  objectFit: "cover",
                  borderRadius: 0.5,
                }}
              />
            </ListItemIcon>
            <ListItemText
              primary={currentLabel}
              sx={{ textAlign: hasRTL ? "right" : "left" }}
            />
          </ListItemButton>
        </ListItem>
        {languageMenu}
      </>
    );
  }

  return (
    <>
      <MenuItem sx={styles} onClick={handleOpen}>
        <ListItemIcon sx={{ minWidth: 40 }}>
          <Box
            component="img"
            src={currentOption.image}
            alt={currentLabel}
            sx={flagTriggerSx}
          />
        </ListItemIcon>
        <Typography variant="body1">{currentLabel}</Typography>
      </MenuItem>
      {languageMenu}
    </>
  );
};

export default LanguageSwitcher;
