import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import React from "react";

// Static SVG fractal-noise texture, inlined as a data URI — same technique
// ReactBits' "Grainient" backgrounds use, minus any animation/regeneration.
const GRAIN_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>` +
      `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter>` +
      `<rect width='100%' height='100%' filter='url(%23n)'/>` +
      `</svg>`,
  );

interface GrainOverlayProps {
  sx?: SxProps<Theme>;
  opacity?: number;
}

/**
 * A static film-grain texture layer. Absolutely positioned and
 * non-interactive — drop it inside a `position: relative` parent.
 */
const GrainOverlay: React.FC<GrainOverlayProps> = ({ sx, opacity = 0.05 }) => {
  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        mixBlendMode: "overlay",
        backgroundImage: `url("${GRAIN_SVG}")`,
        backgroundSize: "180px 180px",
        ...sx,
      }}
    />
  );
};

export default GrainOverlay;
