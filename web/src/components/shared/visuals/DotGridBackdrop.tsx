import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import React from "react";

interface DotGridBackdropProps {
  /** Extra styles merged onto the backdrop layer. */
  sx?: SxProps<Theme>;
  /** Include the soft teal/cyan mesh-gradient wash behind the dots. */
  mesh?: boolean;
  /** Base opacity of the dot grid. */
  dotOpacity?: number;
}

/**
 * A purely decorative, non-interactive background layer: a faint dot grid
 * (radial-dot pattern) optionally over a soft teal→cyan mesh gradient, both
 * masked so they fade toward the edges. Absolutely positioned — drop it inside
 * a `position: relative` parent. Completely static (no animation).
 */
const DotGridBackdrop: React.FC<DotGridBackdropProps> = ({
  sx,
  mesh = true,
  dotOpacity = 0.5,
}) => {
  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        // Fade the whole layer out toward the edges.
        maskImage:
          "radial-gradient(120% 90% at 50% 0%, #000 0%, #000 45%, transparent 80%)",
        WebkitMaskImage:
          "radial-gradient(120% 90% at 50% 0%, #000 0%, #000 45%, transparent 80%)",
        ...sx,
      }}
    >
      {mesh && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(45% 45% at 15% 10%, rgba(13,148,136,0.18) 0%, rgba(13,148,136,0) 70%), radial-gradient(45% 45% at 85% 15%, rgba(34,211,238,0.16) 0%, rgba(34,211,238,0) 70%), radial-gradient(55% 55% at 50% 0%, rgba(13,148,136,0.10) 0%, rgba(13,148,136,0) 75%)",
          }}
        />
      )}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          opacity: dotOpacity,
          backgroundImage:
            "radial-gradient(rgba(13,148,136,0.35) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          backgroundPosition: "-1px -1px",
        }}
      />
    </Box>
  );
};

export default DotGridBackdrop;
