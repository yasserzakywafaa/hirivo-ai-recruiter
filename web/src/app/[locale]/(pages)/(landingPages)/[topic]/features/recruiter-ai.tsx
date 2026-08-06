import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import Paper from "@mui/material/Paper";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SpeedIcon from "@mui/icons-material/Speed";
import Typography from "@mui/material/Typography";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

export const generateMetadata = async (
  locale: LocaleCodeEnum
): Promise<Metadata> => {
  const t = await getTranslations({ locale });
  const siteName = t("APP_NAME");
  const title = t("LANDING_PAGES.RECRUITER_AI.META_DATA.TITLE");
  const description = t("LANDING_PAGES.RECRUITER_AI.META_DATA.DESCRIPTION");
  const keywords = t("LANDING_PAGES.RECRUITER_AI.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.landingPages.recruiterAi}`;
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

const RecruiterAi = async () => {
  const t = await getTranslations("LANDING_PAGES.RECRUITER_AI");

  const features = [
    {
      icon: <AutoAwesomeIcon sx={{ fontSize: 40, color: "primary.main" }} />,
      title: t("FEATURES.AUTOMATION.TITLE"),
      description: t("FEATURES.AUTOMATION.DESCRIPTION"),
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 40, color: "primary.main" }} />,
      title: t("FEATURES.EFFICIENCY.TITLE"),
      description: t("FEATURES.EFFICIENCY.DESCRIPTION"),
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 40, color: "primary.main" }} />,
      title: t("FEATURES.INTELLIGENCE.TITLE"),
      description: t("FEATURES.INTELLIGENCE.DESCRIPTION"),
    },
    {
      icon: <AnalyticsIcon sx={{ fontSize: 40, color: "primary.main" }} />,
      title: t("FEATURES.ANALYTICS.TITLE"),
      description: t("FEATURES.ANALYTICS.DESCRIPTION"),
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: { xs: 4, md: 6 } }}>
        <Box
          sx={{
            py: { xs: 4, md: 6 },
            bgcolor: "background.paper",
            borderRadius: 2,
            mt: 4,
          }}
        >
          <Typography
            variant="h3"
            component="h2"
            gutterBottom
            sx={{ textAlign: "center", mb: 4 }}
          >
            {t("BENEFITS.TITLE")}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              maxWidth: "800px",
              mx: "auto",
              textAlign: "center",
            }}
          >
            {t("BENEFITS.DESCRIPTION")}
          </Typography>
        </Box>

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
                  textAlign: "center",
                  transition: "transform 0.2s",
                  "&:hover": {
                    transform: "translateY(-8px)",
                  },
                }}
              >
                <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                <Typography variant="h6" component="h3" gutterBottom>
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
    </Container>
  );
};

export default RecruiterAi;
