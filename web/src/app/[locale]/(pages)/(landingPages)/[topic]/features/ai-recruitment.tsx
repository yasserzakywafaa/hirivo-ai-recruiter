import {
  AnalyticsRounded,
  CheckCircleOutlineRounded,
  SearchRounded,
  SmartToyRounded,
  WorkOutlineRounded,
} from "@mui/icons-material";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";
import { theme } from "@/src/lib/application/shared/themes";

export const generateMetadata = async (
  locale: LocaleCodeEnum
): Promise<Metadata> => {
  const t = await getTranslations({ locale });
  const siteName = t("APP_NAME");
  const title = t("LANDING_PAGES.AI_RECRUITMENT.META_DATA.TITLE");
  const description = t("LANDING_PAGES.AI_RECRUITMENT.META_DATA.DESCRIPTION");
  const keywords = t("LANDING_PAGES.AI_RECRUITMENT.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.landingPages.aiRecruitment}`;
  const images = [
    {
      url: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: locale,
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
    alternates: {
      canonical: url,
    },
  };
};

const AiRecruitment = async () => {
  const t = await getTranslations("LANDING_PAGES.AI_RECRUITMENT");

  const features = [
    {
      icon: <SearchRounded fontSize="large" color="primary" />,
      title: t("FEATURES.SOURCING.TITLE"),
      description: t("FEATURES.SOURCING.DESCRIPTION"),
    },
    {
      icon: <WorkOutlineRounded fontSize="large" color="primary" />,
      title: t("FEATURES.MATCHING.TITLE"),
      description: t("FEATURES.MATCHING.DESCRIPTION"),
    },
    {
      icon: <AnalyticsRounded fontSize="large" color="primary" />,
      title: t("FEATURES.ANALYTICS.TITLE"),
      description: t("FEATURES.ANALYTICS.DESCRIPTION"),
    },
    {
      icon: <SmartToyRounded fontSize="large" color="primary" />,
      title: t("FEATURES.AUTOMATION.TITLE"),
      description: t("FEATURES.AUTOMATION.DESCRIPTION"),
    },
  ];

  const capabilities = [
    t("CAPABILITIES.ITEM_1"),
    t("CAPABILITIES.ITEM_2"),
    t("CAPABILITIES.ITEM_3"),
    t("CAPABILITIES.ITEM_4"),
    t("CAPABILITIES.ITEM_5"),
  ];

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          py: { xs: 6, md: 10 },
          px: { xs: 2, md: 0 },
        }}
      >
        {/* Hero Section with Gradient Background */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, md: 6 },
            mb: 8,
            borderRadius: 4,
            background: `linear-gradient(135deg, ${theme.palette.primary.light}15 0%, ${theme.palette.primary.main}15 100%)`,
            textAlign: "center",
          }}
        >
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontSize: { xs: "2.5rem", md: "3.5rem" },
              fontWeight: 700,
              lineHeight: 1.1,
              mb: 3,
            }}
          >
            {t("HERO.TITLE")}
          </Typography>

          <Typography
            variant="h5"
            color="text.secondary"
            sx={{
              maxWidth: 800,
              mx: "auto",
              fontSize: { xs: "1.1rem", md: "1.25rem" },
            }}
          >
            {t("HERO.SUBTITLE")}
          </Typography>
        </Paper>

        {/* Description Section */}
        <Paper
          elevation={2}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 8,
            borderRadius: 3,
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              background: `linear-gradient(to bottom, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
            },
          }}
        >
          <Typography
            variant="h4"
            component="h2"
            gutterBottom
            sx={{ mb: 2, fontWeight: 600 }}
          >
            {t("DESCRIPTION.TITLE")}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              lineHeight: 1.7,
              fontSize: { xs: "0.95rem", md: "1rem" },
            }}
          >
            {t("DESCRIPTION.SUBTITLE")}
          </Typography>
        </Paper>

        {/* Capabilities Section */}
        <Paper
          elevation={2}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              background: `linear-gradient(to bottom, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
            },
          }}
        >
          <Typography
            variant="h4"
            component="h2"
            gutterBottom
            sx={{ mb: 4, fontWeight: 600 }}
          >
            {t("CAPABILITIES.TITLE")}
          </Typography>
          <Stack spacing={2}>
            {capabilities.map((capability, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  pl: 2,
                }}
              >
                <CheckCircleOutlineRounded
                  sx={{
                    color: "success.main",
                    mr: 2,
                    mt: 0.5,
                    fontSize: "1.25rem",
                  }}
                />
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{
                    lineHeight: 1.7,
                    fontSize: { xs: "0.95rem", md: "1rem" },
                  }}
                >
                  {capability}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>

        {/* Features Grid with Hover Effects */}
        <Box sx={{ my: 8 }}>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    borderRadius: 3,
                    textAlign: "center",
                    transition: "all 0.3s ease",
                    background: `linear-gradient(145deg, ${theme.palette.background.paper} 0%, ${theme.palette.primary.light}10 100%)`,
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: theme.shadows[8],
                    },
                  }}
                >
                  <Box
                    sx={{
                      mb: 2,
                      p: 1.5,
                      borderRadius: "50%",
                      background: `${theme.palette.primary.main}15`,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
    </Container>
  );
};

export default AiRecruitment;
