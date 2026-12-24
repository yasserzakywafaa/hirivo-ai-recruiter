"use client";

import {
  Box,
  SxProps,
  Theme,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  ModeNightOutlined,
  SettingsBrightnessOutlined,
  SvgIconComponent,
  WbSunnyOutlined,
} from "@mui/icons-material";
import { useTranslations } from "next-intl";

import {
  THEME_PREFERENCE_OPTIONS,
  type ThemePreference,
} from "@yasserzakywafaa/client-core";

const THEME_LABEL_KEYS: Record<
  ThemePreference,
  "THEME_SYSTEM" | "THEME_LIGHT" | "THEME_DARK"
> = {
  system: "THEME_SYSTEM",
  light: "THEME_LIGHT",
  dark: "THEME_DARK",
};

const WEB_THEME_ICONS: Record<ThemePreference, SvgIconComponent> = {
  system: SettingsBrightnessOutlined,
  light: WbSunnyOutlined,
  dark: ModeNightOutlined,
};

export interface ThemeSwitcherProps {
  value: ThemePreference;
  /** `origin` is the button that was pressed: the new theme opens from it. */
  onChange: (
    preference: ThemePreference,
    origin?: Element | null
  ) => void | Promise<void>;
  accentColor?: string;
  sx?: SxProps<Theme>;
  showLabel?: boolean;
}

const ThemeSwitcher = ({
  value,
  onChange,
  accentColor,
  sx,
  showLabel = true,
}: ThemeSwitcherProps) => {
  const t = useTranslations("SETTINGS");
  const muiTheme = useTheme();
  const accent = accentColor ?? muiTheme.palette.primary.main;

  const handleChange = async (
    event: React.MouseEvent<HTMLElement>,
    next: ThemePreference | null
  ) => {
    if (!next) {
      return;
    }
    await onChange(next, event.currentTarget);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: showLabel ? "space-between" : "center",
        gap: 1.5,
        px: showLabel ? 2 : 0,
        py: showLabel ? 1.25 : 0,
        minHeight: showLabel ? 48 : undefined,
        ...sx,
      }}
      role="group"
      aria-label={t("THEME")}
    >
      {showLabel ? (
        <Typography variant="body1" color="text.primary" sx={{ flexShrink: 0 }}>
          {t("THEME")}
        </Typography>
      ) : null}
      <ToggleButtonGroup
        exclusive
        size="small"
        value={value}
        onChange={handleChange}
        aria-label={t("THEME")}
        sx={{
          flexShrink: 0,
          p: 0.5,
          gap: 0.25,
          borderRadius: 999,
          bgcolor:
            muiTheme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.08)"
              : "rgba(0, 0, 0, 0.06)",
          "& .MuiToggleButtonGroup-grouped": {
            border: "2px solid transparent !important",
            borderRadius: "14px !important",
            margin: 0,
            minWidth: 32,
            width: 32,
            minHeight: 30,
            py: 0.25,
            px: 0,
            color: muiTheme.palette.text.primary,
            "& .MuiSvgIcon-root": {
              color: muiTheme.palette.text.primary,
              fontSize: 16,
            },
            "&.Mui-selected": {
              bgcolor: muiTheme.palette.background.paper,
              borderColor: `${accent} !important`,
              color: accent,
              "& .MuiSvgIcon-root": {
                color: accent,
              },
              "&:hover": {
                bgcolor: muiTheme.palette.background.paper,
              },
            },
            "&:hover": {
              bgcolor:
                muiTheme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.06)"
                  : "rgba(0, 0, 0, 0.04)",
            },
          },
        }}
      >
        {THEME_PREFERENCE_OPTIONS.map((opt) => {
          const Icon = WEB_THEME_ICONS[opt.value];
          return (
            <ToggleButton
              key={opt.value}
              value={opt.value}
              aria-label={t(THEME_LABEL_KEYS[opt.value])}
            >
              <Icon sx={{ fontSize: 16 }} />
            </ToggleButton>
          );
        })}
      </ToggleButtonGroup>
    </Box>
  );
};

export default ThemeSwitcher;
