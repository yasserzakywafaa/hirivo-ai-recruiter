import * as React from "react";

import { Box, Container, Stack, Typography } from "@mui/material";
import { borderRadius, theme } from "@/src/lib/application/shared/themes";
import { getTranslations } from "next-intl/server";

import HeroAvatarCallingText from "./HeroAvatarCallingText";
import HeroCtaButton from "./HeroCtaButton";
import HeroSecondaryCtaButton from "./HeroSecondaryCtaButton";
// import HeroStartVideoButton from "./HeroStartVideoButton";
import HeroVideo from "./HeroVideo";

interface HeroProps {
  title: string;
  tileHighlight: string;
  subheader: string;
}

const Hero = async ({ title, tileHighlight, subheader }: HeroProps) => {
  const t = await getTranslations();

  // Use provided props or fall back to default translations
  const displayHeader = title || t("HERO.HEADER");
  const displayHeaderHighlight = tileHighlight || t("HERO.HEADER_HIGHLIGHT");
  const displaySubheader = subheader || t("HERO.SUBHEADER");

  return (
    <Box id="hero">
      <Container
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pt: { xs: 6, sm: 10 },
          pb: { xs: 8, sm: 10 },
        }}
      >
        <Stack
          spacing={2}
          useFlexGap
          sx={{ alignItems: "center", width: { xs: "100%", sm: "100%" } }}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.75,
              mb: 1,
              borderRadius: 999,
              border: "1px solid",
              borderColor: "rgba(13,148,136,0.35)",
              backgroundColor: "rgba(13,148,136,0.08)",
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "primary.main",
              letterSpacing: "0.02em",
            }}
          >
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "primary.main",
                boxShadow: "0 0 0 4px rgba(13,148,136,0.18)",
              }}
            />
            {t("APP_NAME")}
            <Box component="span" sx={{ opacity: 0.6, fontWeight: 500 }}>
              · AI Recruiter
            </Box>
          </Box>

          <Typography
            variant="h1"
            sx={{
              textAlign: "center",
              justifyContent: "center",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              fontSize: { xs: "2rem", sm: "3rem", md: "4rem" },
            }}
          >
            {displayHeader}
            <Typography
              component="span"
              sx={{
                fontSize: "inherit",
                fontFamily: "inherit",
                backgroundImage:
                  "linear-gradient(90deg, #0D9488 0%, #22D3EE 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "primary.main",
              }}
            >
              &nbsp;{displayHeaderHighlight}&nbsp;
            </Typography>
          </Typography>

          <Typography
            component="h5"
            sx={{
              textAlign: "center",
              color: "text.secondary",
              width: { sm: "100%", md: "100%" },
            }}
          >
            {displaySubheader}
          </Typography>

          <Stack
            useFlexGap
            flexWrap="wrap"
            direction={{ xs: "column", sm: "row" }}
            justifyContent="center"
            alignItems="center"
            spacing={1.5}
            sx={{ pt: 2, width: { xs: "100%", sm: "auto" } }}
          >
            <HeroCtaButton label={t("HERO.CTA_DEMO")} />
            <HeroSecondaryCtaButton label={t("HERO.CTA_SECONDARY")} />
          </Stack>
        </Stack>

        <Box
          id="image-container"
          sx={{
            alignSelf: "center",
            width: "100%",
            height: "100%",
            aspectRatio: "16/9",
            maxWidth: "62.5rem",
            marginTop: theme.spacing(8),
            borderRadius: `${borderRadius}px`,
            position: "relative",
            overflow: "hidden",
            outline: "6px solid",
            border: "1px solid",
            outlineColor: "hsla(220, 25%, 80%, 0.2)",
            boxShadow: `0 0 70px -10px #000`,
            borderColor: (theme.vars || theme).palette.grey[200],
            [theme.breakpoints.up("sm")]: {
              marginTop: theme.spacing(10),
            },
            backgroundRepeat: "no-repeat",
          }}
        >
          <HeroVideo />

          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              borderRadius: `${borderRadius}px`,
              mb: { xs: 2, sm: 6, md: 10 },
              px: 3,

              textAlign: "center",
            }}
          >
            <HeroAvatarCallingText text={t("HERO.AVATAR_IS_CALLING")} />

            {/* <HeroStartVideoButton label={t("HERO.CTA_START_VIDEO")} /> */}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Hero;
