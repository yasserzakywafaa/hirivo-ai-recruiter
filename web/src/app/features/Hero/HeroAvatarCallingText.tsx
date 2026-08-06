"use client";

import { Typography } from "@mui/material";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

const HeroAvatarCallingText = ({ text }: { text: string }) => {
  const { isMobile, isTablet } = useDeviceSize();

  return (
    <Typography
      variant={isMobile ? "subtitle1" : isTablet ? "h5" : "h4"}
      component="p"
      sx={{
        mb: isMobile ? 1 : isTablet ? 1 : 3,
        color: "common.white",
        fontFamily: "inherit",
        textShadow: `0px 0px 10px #000`,
      }}
    >
      {text}
    </Typography>
  );
};

export default HeroAvatarCallingText;
