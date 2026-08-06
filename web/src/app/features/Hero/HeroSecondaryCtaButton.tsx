"use client";

import { Button } from "@mui/material";
import { scrollToSection } from "@/src/lib/utils/scrollTo";

const HeroSecondaryCtaButton = ({ label }: { label: string }) => {
  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    event.preventDefault();
    scrollToSection("features");
  };

  return (
    <Button
      size="large"
      color="primary"
      variant="outlined"
      onClick={handleClick}
      sx={{
        minWidth: "fit-content",
        textTransform: "none",
        borderColor: "rgba(13,148,136,0.45)",
        backgroundColor: "rgba(13,148,136,0.04)",
        "&:hover": {
          borderColor: "primary.main",
          backgroundColor: "rgba(13,148,136,0.10)",
          color: "primary.main",
        },
      }}
    >
      {label}
    </Button>
  );
};

export default HeroSecondaryCtaButton;
