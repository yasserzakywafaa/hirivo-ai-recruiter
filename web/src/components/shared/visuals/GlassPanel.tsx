import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import React from "react";

interface GlassPanelProps {
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  radius?: number;
  /** Use the dark-surface glass recipe (for panels sitting on dark/gradient backgrounds). */
  tone?: "light" | "dark";
}

/**
 * A static frosted-glass surface — translucent fill + backdrop blur/saturation
 * + a thin bright border + layered soft shadows, adapted from ReactBits'
 * GlassSurface fallback recipe (no JS, no filters, no motion).
 */
const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  sx,
  radius = 20,
  tone = "light",
}) => {
  const isDark = tone === "dark";
  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: `${radius}px`,
        backgroundColor: isDark
          ? "rgba(255,255,255,0.06)"
          : "rgba(255,255,255,0.55)",
        backdropFilter: "blur(16px) saturate(1.8) brightness(1.05)",
        WebkitBackdropFilter: "blur(16px) saturate(1.8) brightness(1.05)",
        border: isDark
          ? "1px solid rgba(255,255,255,0.14)"
          : "1px solid rgba(255,255,255,0.6)",
        boxShadow: isDark
          ? "0 8px 32px 0 rgba(0,0,0,0.35), inset 0 1px 0 0 rgba(255,255,255,0.08)"
          : "0 8px 32px 0 rgba(15,23,42,0.10), inset 0 1px 0 0 rgba(255,255,255,0.6)",
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default GlassPanel;
