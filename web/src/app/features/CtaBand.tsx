import { Box, Button, Stack, Typography } from "@mui/material";
import { getLocale, getTranslations } from "next-intl/server";

import { brandGradient } from "@/src/lib/application/shared/themes";
import GrainOverlay from "@/src/components/shared/visuals/GrainOverlay";
import routes from "@/src/lib/application/routes";
import { withLocale } from "@/src/lib/utils/url";

/**
 * Closing call-to-action band: a rounded, full-width panel painted with the
 * brand teal→cyan gradient and a subtle static dot texture. No animation.
 */
const CtaBand = async () => {
  const t = await getTranslations();
  const locale = await getLocale();

  return (
    <Box sx={{ px: { xs: 2, md: 0 }, py: { xs: 6, md: 10 } }}>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          maxWidth: 1100,
          mx: "auto",
          borderRadius: { xs: 4, md: 6 },
          px: { xs: 3, md: 8 },
          py: { xs: 6, md: 9 },
          textAlign: "center",
          color: "#fff",
          background: brandGradient,
          boxShadow: "0 30px 60px -25px rgba(13,148,136,0.55)",
        }}
      >
        {/* Static grain texture + soft light spots, non-interactive. */}
        <GrainOverlay opacity={0.06} />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(40% 60% at 85% 0%, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 60%)",
          }}
        />

        <Stack spacing={3} alignItems="center" sx={{ position: "relative" }}>
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: "1.9rem", md: "2.75rem" },
              fontWeight: 700,
              color: "#fff",
              maxWidth: 720,
            }}
          >
            {t("CTA_BAND.TITLE")}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "1rem", md: "1.15rem" },
              color: "rgba(255,255,255,0.92)",
              maxWidth: 640,
            }}
          >
            {t("CTA_BAND.SUBTITLE")}
          </Typography>
          <Button
            size="large"
            variant="contained"
            LinkComponent="a"
            href={withLocale(routes.tryDemo, locale)}
            sx={{
              mt: 1,
              px: 4,
              backgroundColor: "#fff",
              color: "primary.main",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#fff",
                color: "primary.main",
                boxShadow: "0 10px 24px -8px rgba(0,0,0,0.35)",
              },
            }}
          >
            {t("CTA_BAND.BUTTON")}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default CtaBand;
