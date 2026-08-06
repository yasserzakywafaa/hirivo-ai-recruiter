import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Typography,
} from "@mui/material";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import FAQ from "@/src/app/features/FAQ";
import GroupsIcon from "@mui/icons-material/Groups";
import Image from "next/image";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import ProductHowItWorks from "./productHowItWorks";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ScientificAssessmentImage from "@/public/images/scientific_assessment.png";
import SpeedIcon from "@mui/icons-material/Speed";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

interface ProductPageContentProps {
  locale: LocaleCodeEnum;
}

const ProductPageContent = async ({ locale }: ProductPageContentProps) => {
  const t = await getTranslations("PAGES.PRODUCT");

  return (
    <Container sx={{ py: 4, mt: 10 }}>
      <Grid container>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h2" component="h1" gutterBottom>
            {t("TITLE")}
          </Typography>

          <Typography variant="h5" component="h2" gutterBottom>
            {t("SUBTITLE")}
          </Typography>
        </Grid>

        <Grid
          size={{ xs: 12, md: 6 }}
          gap={4}
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
        >
          <Button
            size="large"
            color="primary"
            variant="contained"
            sx={{
              textTransform: "uppercase",
              padding: "1rem",
              minWidth: { xs: "100%", sm: "300px" },
              fontSize: "1.2rem",
            }}
            href={withLocale(routes.auth.register, locale)}
          >
            {t("START_A_FREE_TRIAL")}
          </Button>

          <Button
            size="large"
            color="primary"
            variant="contained"
            sx={{
              textTransform: "uppercase",
              fontSize: "1.2rem",
              padding: "1rem",
              minWidth: { xs: "100%", sm: "300px" },
              backgroundColor: "#000",
            }}
            href={withLocale(routes.bookDiscoveryCall, locale)}
          >
            {t("BOOK_DISCOVERY_CALL")}
          </Button>
        </Grid>
      </Grid>

      {/* The Intelligent Evolution of Hiring Section */}
      <Box sx={{ my: 20 }}>
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Typography
            variant="h4"
            component="h2"
            gutterBottom
            sx={{
              fontWeight: 700,
              color: "#2c3e50",
              mb: 3,
            }}
          >
            {t("SECTIONS.INTELLIGENT_EVOLUTION.TITLE")}
          </Typography>

          <Typography
            variant="h6"
            component="p"
            sx={{
              color: "#5a6c7d",
              maxWidth: "800px",
              mx: "auto",
              lineHeight: 1.6,
            }}
          >
            {t("SECTIONS.INTELLIGENT_EVOLUTION.SUBTITLE")}
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Intelligent Automation Card */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent sx={{ textAlign: "center", p: 3, flexGrow: 1 }}>
                <AutoAwesomeIcon
                  sx={{
                    fontSize: 60,
                    color: "#5D25FF",
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    color: "#2c3e50",
                    mb: 2,
                  }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.AUTOMATION.TITLE"
                  )}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.AUTOMATION.DESCRIPTION"
                  )}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Enhanced Efficiency Card */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent sx={{ textAlign: "center", p: 3, flexGrow: 1 }}>
                <SpeedIcon
                  sx={{
                    fontSize: 60,
                    color: "#5D25FF",
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    color: "#2c3e50",
                    mb: 2,
                  }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.EFFICIENCY.TITLE"
                  )}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.EFFICIENCY.DESCRIPTION"
                  )}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Bias Reduction Card */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent sx={{ textAlign: "center", p: 3, flexGrow: 1 }}>
                <GroupsIcon
                  sx={{
                    fontSize: 60,
                    color: "#5D25FF",
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    color: "#2c3e50",
                    mb: 2,
                  }}
                >
                  {t("SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.DIVERSITY.TITLE")}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.DIVERSITY.DESCRIPTION"
                  )}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Data-Driven Insights Card */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent sx={{ textAlign: "center", p: 3, flexGrow: 1 }}>
                <PsychologyIcon
                  sx={{
                    fontSize: 60,
                    color: "#5D25FF",
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    color: "#2c3e50",
                    mb: 2,
                  }}
                >
                  {t("SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.ANALYTICS.TITLE")}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {t(
                    "SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.ANALYTICS.DESCRIPTION"
                  )}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* How it works Section */}
      <ProductHowItWorks />

      {/* Assessment Section */}
      <Box sx={{ mt: 20 }}>
        <Grid container spacing={6} alignItems="center">
          {/* Left Content */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography
              variant="h6"
              component="h5"
              sx={{
                color: "#6c757d",
                mb: 2,
                fontStyle: "italic",
              }}
            >
              {t("SECTIONS.ASSESSMENT.SUBTITLE")}
            </Typography>

            <Typography
              variant="h4"
              component="h2"
              gutterBottom
              sx={{
                fontWeight: 700,
                color: "#2c3e50",
                mb: 4,
                lineHeight: 1.2,
              }}
            >
              {t("SECTIONS.ASSESSMENT.TITLE")}
            </Typography>

            <Box sx={{ mb: 4 }}>
              <Typography
                variant="body1"
                sx={{
                  color: "#5a6c7d",
                  lineHeight: 1.7,
                  fontSize: "1.1rem",
                  mb: 3,
                }}
              >
                {t("SECTIONS.ASSESSMENT.DESCRIPTION")}
              </Typography>
            </Box>
          </Grid>

          {/* Right Graphic */}
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            <Image
              src={ScientificAssessmentImage}
              alt="Scientific Assessment"
              width={300}
              height={300}
            />
          </Grid>
        </Grid>
      </Box>

      <FAQ />
    </Container>
  );
};

export default ProductPageContent;
