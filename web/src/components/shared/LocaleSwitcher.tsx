"use client";

import {
  Button,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  paperClasses,
} from "@mui/material";
import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ArrowDropDown } from "@mui/icons-material";
import Image from "next/image";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";

export enum LocaleOriginatorEnum {
  MAIN_APP = "Main App",
  DASHBOARD = "Dashboard",
}

interface LocaleSwitcherProps {
  originator?: LocaleOriginatorEnum;
}

const languages = APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) => ({
  code: lang.CODE,
  label: lang.LABEL,
  name: lang.NAME,
  flag: lang.FLAG,
  alt: lang.ALT,
}));

const LocaleSwitcher = (props: LocaleSwitcherProps) => {
  const { originator = LocaleOriginatorEnum.MAIN_APP } = props;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();
  const pathname = usePathname();
  const hasRTL = useLocalDirection();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const currentLocale = languages.find((l) => l.code === locale)!;

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
  ) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getLocaleNameText = (locale: string) => {
    switch (locale) {
      case "en":
        return t(`LANGUAGES.EN.NAME`);
      case "de":
        return t(`LANGUAGES.DE.NAME`);
      case "ar":
        return t(`LANGUAGES.AR.NAME`);

      default:
        return t(`LANGUAGES.EN.NAME`);
    }
  };

  const getLocaleCodeText = (locale: string) => {
    switch (locale) {
      case "en":
        return t(`LANGUAGES.EN.CODE`);
      case "de":
        return t(`LANGUAGES.DE.CODE`);
      case "ar":
        return t(`LANGUAGES.AR.CODE`);

      default:
        return t(`LANGUAGES.EN.CODE`);
    }
  };

  const handleChangeLocale = (newLocale: string) => {
    // Replace the locale segment in the pathname
    const segments = pathname.split("/");
    segments[1] = newLocale;
    const newPath = segments.join("/") || "/";

    // Optimistically update dir and lang on the client for immediate feedback
    if (typeof window !== "undefined") {
      document.documentElement.dir =
        newLocale === LocaleCodeEnum.ARABIC ? "rtl" : "ltr";
      document.documentElement.lang = newLocale;

      // Ensure cookie attributes are compatible with how the middleware might set it
      const cookieName = APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE;
      const maxAge = 365 * 24 * 60 * 60; // 1 year in seconds
      const path = "/";
      const sameSite = "Lax";

      document.cookie = `${cookieName}=${newLocale};path=${path};max-age=${maxAge};SameSite=${sameSite}`;
    }

    router.push(newPath);
    setAnchorEl(null);
  };

  const renderMenuItems = () => {
    return (
      <Menu
        anchorEl={anchorEl}
        open={!!anchorEl}
        sx={{
          [`& .${paperClasses.root}`]: {
            borderTop: "2px solid var(--primary-color)",
            borderRadius: `0px 0px 8px 8px`,
            boxShadow: "0px 6px 15px rgba(64,79,104,0.05)",
          },
        }}
        onClose={handleClose}
      >
        {languages.map((lang) => (
          <MenuItem
            key={lang.code}
            disabled={lang.code === locale}
            selected={lang.code === locale}
            onClick={() => handleChangeLocale(lang.code)}
          >
            <ListItemIcon>
              <Image
                src={lang.flag}
                alt={lang.alt}
                width={24}
                height={24}
                loading="lazy"
              />
            </ListItemIcon>
            <ListItemText>{getLocaleNameText(lang.code)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    );
  };

  if (originator === LocaleOriginatorEnum.DASHBOARD) {
    return (
      <>
        <ListItem disablePadding sx={{ display: "block" }}>
          <ListItemButton onClick={handleClick}>
            <ListItemIcon sx={{ color: "unset", minWidth: "45px" }}>
              <Image
                width={24}
                height={24}
                loading="lazy"
                src={currentLocale.flag}
                alt={currentLocale.alt}
              />
            </ListItemIcon>
            <ListItemText
              primary={getLocaleNameText(currentLocale.code)}
              sx={{
                textAlign: hasRTL ? "right" : "left",
              }}
            />
          </ListItemButton>
        </ListItem>

        {renderMenuItems()}
      </>
    );
  }

  return (
    <>
      <Button
        size="small"
        dir={currentLocale.code === LocaleCodeEnum.ARABIC ? "rtl" : "ltr"}
        onClick={handleClick}
      >
        <Image
          width={24}
          height={24}
          style={{ margin: "0 0.5rem" }}
          loading="lazy"
          src={currentLocale.flag}
          alt={currentLocale.alt}
        />

        {getLocaleCodeText(currentLocale.code)}

        <ArrowDropDown fontSize="medium" />
      </Button>

      {renderMenuItems()}
    </>
  );
};

export default LocaleSwitcher;
