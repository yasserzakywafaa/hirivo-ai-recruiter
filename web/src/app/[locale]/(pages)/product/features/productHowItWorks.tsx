import { Box, Button, Grid, Typography } from "@mui/material";

import { getLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

const ProductHowItWorks = async () => {
  const t = await getTranslations();
  const locale = await getLocale();

  return (
    <Box sx={{ my: 20 }}>
      <Box sx={{ mb: 6 }}>
        <Typography
          variant="h6"
          component="h6"
          sx={{
            color: "#6c757d",
            mb: 1,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.SUBTITLE")}
        </Typography>

        <Typography
          variant="h4"
          component="h2"
          sx={{
            fontWeight: 700,
            color: "#2c3e50",
          }}
        >
          {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.TITLE")}
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Step 1 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                backgroundColor: "#5D25FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                mt: 0.5,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "white",
                  fontWeight: 700,
                }}
              >
                01
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                component="h3"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  color: "#2c3e50",
                  mb: 2,
                }}
              >
                {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_1.TITLE")}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#5a6c7d",
                  lineHeight: 1.6,
                  mb: 3,
                }}
              >
                {t(
                  "PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_1.DESCRIPTION"
                )}
              </Typography>

              <Button
                variant="text"
                sx={{
                  color: "#5D25FF",
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: 600,
                }}
                href={withLocale(routes.auth.register, locale)}
              >
                {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_1.CTA")}
              </Button>
            </Box>
          </Box>
        </Grid>

        {/* Step 2 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                backgroundColor: "#e9ecef",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                mt: 0.5,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "#6c757d",
                  fontWeight: 700,
                }}
              >
                02
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                component="h3"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  color: "#2c3e50",
                  mb: 2,
                }}
              >
                {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_2.TITLE")}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#5a6c7d",
                  lineHeight: 1.6,
                }}
              >
                {t(
                  "PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_2.DESCRIPTION"
                )}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Step 3 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                backgroundColor: "#e9ecef",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                mt: 0.5,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "#6c757d",
                  fontWeight: 700,
                }}
              >
                03
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                component="h3"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  color: "#2c3e50",
                  mb: 2,
                }}
              >
                {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_3.TITLE")}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#5a6c7d",
                  lineHeight: 1.6,
                }}
              >
                {t(
                  "PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_3.DESCRIPTION"
                )}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Step 4 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                backgroundColor: "#e9ecef",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                mt: 0.5,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "#6c757d",
                  fontWeight: 700,
                }}
              >
                04
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                component="h3"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  color: "#2c3e50",
                  mb: 2,
                }}
              >
                {t("PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_4.TITLE")}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#5a6c7d",
                  lineHeight: 1.6,
                }}
              >
                {t(
                  "PAGES.PRODUCT.SECTIONS.HOW_IT_WORKS.STEPS.STEP_4.DESCRIPTION"
                )}
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProductHowItWorks;
