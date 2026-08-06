"use client";

import {
  Box,
  Dialog,
  DialogContent,
  ImageList,
  ImageListItem,
  Typography,
} from "@mui/material";
import { useTranslations } from "next-intl";

import Image from "next/image";
import { useState } from "react";

const InterviewScreenshots = ({
  interviewScreenshotsUrls,
}: {
  interviewScreenshotsUrls: string[];
}) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState("");

  const handleClose = () => {
    setOpen(false);
  };

  const handleOpen = (screenshotUrl: string) => {
    setOpen(true);
    setScreenshotUrl(screenshotUrl);
  };

  if (interviewScreenshotsUrls.length === 0) {
    return (
      <Box sx={{ mt: 4, p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          {t("DASHBOARD.PAGES.INTERVIEW_DETAILS.SCREENSHOTS.NOT_AVAILABLE")}
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <ImageList
        cols={2}
        rowHeight={250}
        sx={{ width: "100%", minHeight: "40vh" }}
      >
        {interviewScreenshotsUrls.map((screenshotUrl, index) => (
          <ImageListItem
            key={screenshotUrl}
            onClick={() => handleOpen(screenshotUrl)}
          >
            <Image
              src={screenshotUrl}
              width={500}
              height={500}
              style={{
                width: "100%",
                height: "auto",
                objectFit: "contain",
                border: "1px solid #e0e0e0",
              }}
              alt={`Screenshot ${index + 1}`}
              loading="lazy"
            />
          </ImageListItem>
        ))}
      </ImageList>

      <Dialog open={open} maxWidth="xl" onClose={handleClose}>
        <DialogContent>
          <Image
            width={1920}
            height={1280}
            src={screenshotUrl}
            alt="Screenshot"
            style={{ width: "100%", height: "100%" }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default InterviewScreenshots;
