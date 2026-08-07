"use client";

import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { useTheme } from "@mui/material/styles";
import { brandGradient } from "@/src/lib/application/shared/themes";
import React from "react";

interface GradientBorderCardProps {
  children: React.ReactNode;
  /** Extra styles merged onto the card surface. */
  sx?: SxProps<Theme>;
  /** Thickness of the gradient ring in px. */
  ringWidth?: number;
  /** Radius of the card corners. */
  radius?: number;
  /** "solid" = theme-paper surface (default). "glass" = frosted glassmorphism surface. */
  variant?: "solid" | "glass";
}

/**
 * A static "spotlight" card: a theme-aware or frosted-glass surface wrapped
 * in a subtle teal→cyan gradient border ring, a faint inner brand tint, and a
 * soft shadow. No animation — the ring and glow are painted once.
 */
const GradientBorderCard: React.FC<GradientBorderCardProps> = ({
  children,
  sx,
  ringWidth = 1,
  radius = 20,
  variant = "solid",
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isGlass = variant === "glass";

  const glassBackground = isDark
    ? "rgba(255, 255, 255, 0.08)"
    : "rgba(255, 255, 255, 0.55)";
  const glassShadow = isDark
    ? "0 8px 32px 0 rgba(0, 0, 0, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)"
    : "0 8px 32px 0 rgba(15, 23, 42, 0.10), inset 0 1px 0 0 rgba(255, 255, 255, 0.6)";
  const solidShadow = isDark
    ? "0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 32px -18px rgba(13, 148, 136, 0.22)"
    : "0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 32px -18px rgba(13, 148, 136, 0.30)";

  return (
    <Box
      sx={{
        position: "relative",
        height: "100%",
        borderRadius: `${radius}px`,
        p: { xs: 3, md: 3.5 },
        overflow: "hidden",
        backgroundColor: isGlass ? glassBackground : "background.paper",
        border: isGlass
          ? `1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.65)"}`
          : `1px solid ${theme.palette.divider}`,
        backdropFilter: isGlass
          ? "blur(16px) saturate(1.8) brightness(1.05)"
          : undefined,
        WebkitBackdropFilter: isGlass
          ? "blur(16px) saturate(1.8) brightness(1.05)"
          : undefined,
        backgroundImage:
          "radial-gradient(120% 90% at 0% 0%, rgba(13,148,136,0.06) 0%, rgba(13,148,136,0) 45%), radial-gradient(120% 90% at 100% 100%, rgba(34,211,238,0.05) 0%, rgba(34,211,238,0) 45%)",
        boxShadow: isGlass ? glassShadow : solidShadow,
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          padding: `${ringWidth}px`,
          background: brandGradient,
          opacity: isDark ? 0.45 : 0.55,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default GradientBorderCard;
