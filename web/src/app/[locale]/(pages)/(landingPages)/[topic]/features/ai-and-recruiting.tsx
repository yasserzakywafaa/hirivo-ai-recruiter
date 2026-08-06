import {
  AutoFixHighRounded,
  CheckCircleOutlineRounded,
  Diversity3Rounded,
  ListAltRounded,
  PsychologyRounded,
  SpeedRounded,
  TransformRounded,
  TrendingUpRounded,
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
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.landingPages.aiAndRecruiting}`;
  const title = t("LANDING_PAGES.AI_AND_RECRUITING.META_DATA.TITLE");
  const description = t(
    "LANDING_PAGES.AI_AND_RECRUITING.META_DATA.DESCRIPTION"
  );
  const keywords = t("LANDING_PAGES.AI_AND_RECRUITING.META_DATA.KEYWORDS");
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
      url: url,
      type: "website",
      locale: locale,
      siteName,
      images,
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

const AiAndRecruiting = async () => {
  const t = await getTranslations("LANDING_PAGES.AI_AND_RECRUITING");
  const features = [
    {
      icon: <AutoFixHighRounded fontSize="large" color="primary" />,
      title: t("FEATURES.AUTOMATION.TITLE"),
      description: t("FEATURES.AUTOMATION.DESCRIPTION"),
    },
    {
      icon: <SpeedRounded fontSize="large" color="primary" />,
      title: t("FEATURES.EFFICIENCY.TITLE"),
      description: t("FEATURES.EFFICIENCY.DESCRIPTION"),
    },
    {
      icon: <Diversity3Rounded fontSize="large" color="primary" />,
      title: t("FEATURES.DIVERSITY.TITLE"),
      description: t("FEATURES.DIVERSITY.DESCRIPTION"),
    },
    {
      icon: <PsychologyRounded fontSize="large" color="primary" />,
      title: t("FEATURES.ANALYTICS.TITLE"),
      description: t("FEATURES.ANALYTICS.DESCRIPTION"),
    },
  ];
  const benefits = [
    t("BENEFITS.ITEM_1"),
    t("BENEFITS.ITEM_2"),
    t("BENEFITS.ITEM_3"),
    t("BENEFITS.ITEM_4"),
    t("BENEFITS.ITEM_5"),
  ];

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          py: { xs: 6, md: 10 },
          px: { xs: 2, md: 0 },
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
          {t("DESCRIPTION.TITLE")}
        </Typography>

        <Typography
          variant="h5"
          color="text.secondary"
          sx={{
            maxWidth: 800,
            mx: "auto",
            mb: 8,
            fontSize: { xs: "1.1rem", md: "1.25rem" },
          }}
        >
          {t("DESCRIPTION.SUBTITLE")}
        </Typography>

        <Box sx={{ flexGrow: 1, mb: 8 }}>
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
                    transition: "transform 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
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

        <Box>
          <Stack spacing={{ xs: 4, md: 6 }}>
            {/* Transformation Section */}
            <Paper
              elevation={2} // Softer base shadow
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                borderTop: `3px solid ${theme.palette.primary.light}`, // Accent border
                transition: "transform 0.3s ease-out, box-shadow 0.3s ease-out", // Smoother transition
                "&:hover": {
                  transform: "translateY(-6px)", // Slightly more lift
                  boxShadow: theme.shadows[8], // More pronounced shadow
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2.5 }}>
                <TransformRounded
                  color="primary"
                  sx={{ mr: 1.5, fontSize: { xs: "1.8rem", md: "2.2rem" } }}
                />
                <Typography
                  variant="h5"
                  component="h2"
                  fontWeight={700}
                  color="primary.dark"
                >
                  {t("TRANSFORMATION.TITLE")}
                </Typography>
              </Box>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  lineHeight: 1.7,
                  fontSize: { xs: "0.95rem", md: "1rem" },
                }}
              >
                {t("TRANSFORMATION.DESCRIPTION")}
              </Typography>
            </Paper>

            {/* Benefits Section */}
            <Paper
              elevation={2} // Softer base shadow
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                borderTop: `3px solid ${theme.palette.primary.light}`, // Accent border
                transition: "transform 0.3s ease-out, box-shadow 0.3s ease-out", // Smoother transition
                "&:hover": {
                  transform: "translateY(-6px)", // Slightly more lift
                  boxShadow: theme.shadows[8], // More pronounced shadow
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2.5 }}>
                <ListAltRounded
                  color="primary"
                  sx={{ mr: 1.5, fontSize: { xs: "1.8rem", md: "2.2rem" } }}
                />
                <Typography
                  variant="h5"
                  component="h2"
                  fontWeight={700}
                  color="primary.dark"
                >
                  {t("BENEFITS.TITLE")}
                </Typography>
              </Box>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {benefits.map((benefit, index) => (
                  <Box
                    key={index}
                    sx={{ display: "flex", alignItems: "flex-start" }}
                  >
                    <CheckCircleOutlineRounded
                      sx={{
                        color: "success.main",
                        mr: 1.5,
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
                      {benefit}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>

            {/* Future Section */}
            <Paper
              elevation={2} // Softer base shadow
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                borderTop: `3px solid ${theme.palette.primary.light}`, // Accent border
                transition: "transform 0.3s ease-out, box-shadow 0.3s ease-out", // Smoother transition
                "&:hover": {
                  transform: "translateY(-6px)", // Slightly more lift
                  boxShadow: theme.shadows[8], // More pronounced shadow
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2.5 }}>
                <TrendingUpRounded
                  color="primary"
                  sx={{ mr: 1.5, fontSize: { xs: "1.8rem", md: "2.2rem" } }}
                />
                <Typography
                  variant="h5"
                  component="h2"
                  fontWeight={700}
                  color="primary.dark"
                >
                  {t("FUTURE.TITLE")}
                </Typography>
              </Box>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  lineHeight: 1.7,
                  fontSize: { xs: "0.95rem", md: "1rem" },
                }}
              >
                {t("FUTURE.DESCRIPTION")}
              </Typography>
            </Paper>
          </Stack>
        </Box>
      </Box>
    </Container>
  );
};

export default AiAndRecruiting;
