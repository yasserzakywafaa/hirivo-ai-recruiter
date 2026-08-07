import { Box, Typography } from "@mui/material";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import Grid from "@mui/material/Grid";
import InsightsIcon from "@mui/icons-material/Insights";
import IntegrationInstructionsIcon from "@mui/icons-material/IntegrationInstructions";
import DotGridBackdrop from "@/src/components/shared/visuals/DotGridBackdrop";
import GradientBorderCard from "@/src/components/shared/visuals/GradientBorderCard";
import GrainOverlay from "@/src/components/shared/visuals/GrainOverlay";
import React from "react";
import { getTranslations } from "next-intl/server";

const FeatureShowcase: React.FC = async () => {
  const t = await getTranslations();

  const features = [
    {
      icon: <AssignmentIndIcon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_1.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_1.DESCRIPTION"),
    },
    {
      icon: <CalendarMonthIcon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_2.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_2.DESCRIPTION"),
    },
    {
      icon: <InsightsIcon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_3.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_3.DESCRIPTION"),
    },
    {
      icon: <IntegrationInstructionsIcon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_4.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_4.DESCRIPTION"),
    },
    {
      icon: <AccessTimeIcon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_5.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_5.DESCRIPTION"),
    },
    {
      icon: <Diversity3Icon fontSize="large" color="primary" />,
      title: t("FEATURE_SHOWCASE.ITEMS.ITEM_6.TITLE"),
      description: t("FEATURE_SHOWCASE.ITEMS.ITEM_6.DESCRIPTION"),
    },
  ];

  // Bento column spans per card (12-col grid): a wide flagship card on the
  // first row and a full-width card to close the grid.
  const mdSpan = [4, 8, 4, 4, 4, 12];
  const smSpan = [6, 6, 6, 6, 12, 12];

  return (
    <Box
      id="feature-showcase"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: { xs: 4, md: 6 },
        py: { xs: 6, md: 10 },
        px: { xs: 2, md: 0 },
        textAlign: "center",
        scrollMarginTop: "96px",
      }}
    >
      <DotGridBackdrop dotOpacity={0.35} />
      <GrainOverlay />
      <Box sx={{ position: "relative", zIndex: 1 }}>
      <Typography
        variant="h3"
        fontWeight={700}
        color="text.primary"
        sx={{
          mb: 2,
          fontSize: { xs: "2rem", md: "2.8rem" },
          lineHeight: 1.1,
        }}
      >
        {t("FEATURE_SHOWCASE.SECTION_TITLE")}
      </Typography>
      <Typography
        variant="subtitle1"
        color="text.secondary"
        sx={{
          mb: 6,
          maxWidth: 700,
          mx: "auto",
          fontSize: { xs: "1.1rem", md: "1.25rem" },
        }}
      >
        {t("FEATURE_SHOWCASE.SECTION_SUBTITLE")}
      </Typography>
      <Grid
        container
        spacing={3}
        justifyContent="center"
        sx={{ maxWidth: 1200, mx: "auto" }}
      >
        {features.map((feature, idx) => (
          <Grid
            size={{ xs: 12, sm: smSpan[idx], md: mdSpan[idx] }}
            key={feature.title}
          >
            <GradientBorderCard
              variant="glass"
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
                minHeight: 220,
              }}
            >
              <Box
                sx={{
                  mb: 2,
                  display: "inline-flex",
                  p: 1.25,
                  borderRadius: 2.5,
                  backgroundColor: "rgba(13,148,136,0.10)",
                  border: "1px solid rgba(13,148,136,0.20)",
                }}
              >
                {feature.icon}
              </Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                {feature.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {feature.description}
              </Typography>
            </GradientBorderCard>
          </Grid>
        ))}
      </Grid>
      </Box>
    </Box>
  );
};

export default FeatureShowcase;
