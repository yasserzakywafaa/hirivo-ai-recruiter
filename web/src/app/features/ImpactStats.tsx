import { Box, Typography } from "@mui/material";

import GradientBorderCard from "@/src/components/shared/visuals/GradientBorderCard";
import Grid from "@mui/material/Grid";
import React from "react";
import { brandGradient } from "@/src/lib/application/shared/themes";
import { getTranslations } from "next-intl/server";
import { theme } from "@/src/lib/application/shared/themes";

const ImpactStats = async () => {
  const t = await getTranslations();

  const features = [
    {
      title: t("IMPACT_STATS.ITEMS.ITEM_1.TITLE"),
      stat: t("IMPACT_STATS.ITEMS.ITEM_1.STAT"),
      description: t("IMPACT_STATS.ITEMS.ITEM_1.DESCRIPTION"),
    },
    {
      title: t("IMPACT_STATS.ITEMS.ITEM_2.TITLE"),
      stat: t("IMPACT_STATS.ITEMS.ITEM_2.STAT"),
      description: t("IMPACT_STATS.ITEMS.ITEM_2.DESCRIPTION"),
    },
    {
      title: t("IMPACT_STATS.ITEMS.ITEM_3.TITLE"),
      stat: t("IMPACT_STATS.ITEMS.ITEM_3.STAT"),
      description: t("IMPACT_STATS.ITEMS.ITEM_3.DESCRIPTION"),
    },
  ];

  return (
    <Box
      sx={{
        background: theme.palette.background.default,
        py: { xs: 6, md: 10 },
        px: { xs: 2, md: 0 },
        textAlign: "center",
      }}
    >
      <Typography
        variant="h3"
        fontWeight={700}
        sx={{
          mb: 2,
          fontSize: { xs: "2rem", md: "2.8rem" },
          lineHeight: 1.1,
        }}
      >
        {t("IMPACT_STATS.SECTION_TITLE")}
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
        {t("IMPACT_STATS.SECTION_SUBTITLE")}
      </Typography>
      <Grid
        container
        spacing={3}
        justifyContent="center"
        sx={{ maxWidth: 1200, mx: "auto" }}
      >
        {features.map((feature, idx) => (
          <Grid size={{ xs: 12, md: 4 }} key={feature.title}>
            <GradientBorderCard
              sx={{
                p: { xs: 3, md: 5 },
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                minHeight: 260,
              }}
            >
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                {feature.title}
              </Typography>
              <Typography
                variant="h2"
                fontWeight={700}
                sx={{
                  mb: 2,
                  fontSize: { xs: "2.75rem", md: "4rem" },
                  backgroundImage: brandGradient,
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {feature.stat}
              </Typography>
              <Box
                sx={{
                  width: 56,
                  height: 3,
                  borderRadius: 3,
                  background: brandGradient,
                  mb: 2,
                }}
              />
              <Typography variant="body1" color="text.secondary">
                {feature.description}
              </Typography>
            </GradientBorderCard>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ImpactStats;
