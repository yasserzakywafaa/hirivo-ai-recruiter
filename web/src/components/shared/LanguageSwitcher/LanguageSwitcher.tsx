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

import { LANGUAGE_OPTIONS } from "@/src/lib/i18n/languageOptions";
import { useChangeLocale } from "@/src/lib/i18n/useChangeLocale";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";
import Image from "next/image";

export interface LanguageSwitcherProps {
  onLanguageChange?: (lang: LocaleCodeEnum) => void | Promise<void>;
  styles?: SxProps<Theme>;
  /** Render as a dashboard sidebar list row instead of a settings menu item. */
  variant?: "menu" | "list";
}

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
      {LANGUAGE_OPTIONS.map((option) => (
        <MenuItem
          key={option.value}
          onClick={() => handleSelect(option.value)}
          selected={locale === option.value}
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
            <Image
              src={option.image}
              alt={option.label}
              width={20}
              height={20}
              style={{
                objectFit: "cover",
                display: "block",
                borderRadius: "50%",
              }}
            />
          </Box>
          <Typography
            variant="body2"
            component="span"
            sx={{ flex: "1 1 auto" }}
          >
            {option.label}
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
              <Image
                src={currentOption.image}
                alt={currentOption.label}
                width={20}
                height={20}
                style={{ borderRadius: "50%" }}
              />
            </ListItemIcon>
            <ListItemText
              primary={currentOption.label}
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
          <Image
            src={currentOption.image}
            alt={currentOption.label}
            width={18}
            height={18}
            style={{ objectFit: "cover", borderRadius: 2, marginRight: 12 }}
          />
        </ListItemIcon>
        <Typography variant="body1">{currentOption.label}</Typography>
      </MenuItem>
      {languageMenu}
    </>
  );
};

export default LanguageSwitcher;
