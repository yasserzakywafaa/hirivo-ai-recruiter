"use client";

import { Fab, Zoom } from "@mui/material";
import { useEffect, useState } from "react";

import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { scrollToTop } from "@/src/lib/utils/scrollTo";
import useDetectScroll from "@/src/lib/hooks/useDetectScroll";

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { isScrolledFromTop } = useDetectScroll();

  const toggleVisibility = () => {
    setIsVisible(isScrolledFromTop);
  };

  useEffect(() => {
    toggleVisibility();
  }, [isScrolledFromTop]);

  return (
    <Zoom in={isVisible}>
      <Fab
        size="small"
        onClick={scrollToTop}
        aria-label="scroll back to top"
        sx={{
          position: "fixed",
          boxShadow: "none",
          bgcolor: "background.paper",
          color: "text.primary",
          border: 1,
          borderColor: "divider",
          bottom: (theme) => theme.spacing(6),
          right: (theme) => theme.spacing(4),
          ":hover": {
            color: "primary.contrastText",
            border: "none",
            bgcolor: "primary.main",
          },
        }}
      >
        <KeyboardArrowUpIcon />
      </Fab>
    </Zoom>
  );
};

export default ScrollToTopButton;
