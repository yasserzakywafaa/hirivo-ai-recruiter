"use client";

import "./Footer.scss";

import * as React from "react";

import {
  AlternateEmail,
  Facebook,
  Instagram,
  LinkedIn,
  YouTube,
} from "@mui/icons-material";
import { Box, Container, Grid, Stack, Typography } from "@mui/material";
import {
  brandGradient,
  darkBackground,
} from "@/src/lib/application/shared/themes";
import { useLocale, useTranslations } from "next-intl";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import GrainOverlay from "../visuals/GrainOverlay";
import Image from "next/image";
import Link from "next/link";
import Logo from "../Logo";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";
import { withLocale } from "@/src/lib/utils/url";

const Footer = () => {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();

  const handleFooterLinkItemClick =
    (route: string) =>
    (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
      event.preventDefault();
      router.push(route);
    };

  // Internal link that keeps the SPA navigation + locale-prefixing pattern.
  const NavLink = ({ route, label }: { route: string; label: string }) => (
    <Link
      href={withLocale(route, locale)}
      onClick={handleFooterLinkItemClick(route)}
    >
      {label}
    </Link>
  );

  const socials = [
    { href: routes.external.facebook, icon: <Facebook fontSize="small" /> },
    { href: routes.external.instagram, icon: <Instagram fontSize="small" /> },
    { href: routes.external.youtube, icon: <YouTube fontSize="small" /> },
    { href: routes.external.linkedin, icon: <LinkedIn fontSize="small" /> },
  ];

  return (
    <Box
      component="footer"
      className="footer"
      sx={{
        position: "relative",
        overflow: "hidden",
        backgroundColor: darkBackground,
        // Thin brand gradient rule along the very top edge.
        borderTop: "2px solid transparent",
        borderImage: `${brandGradient} 1`,
      }}
    >
      {/* Static decorative glow + dot texture, non-interactive. */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(50% 60% at 12% 0%, rgba(13,148,136,0.18) 0%, rgba(13,148,136,0) 60%), radial-gradient(45% 55% at 90% 10%, rgba(34,211,238,0.10) 0%, rgba(34,211,238,0) 60%)",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.4,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(80% 60% at 50% 0%, #000 0%, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(80% 60% at 50% 0%, #000 0%, transparent 70%)",
        }}
      />
      <GrainOverlay opacity={0.04} />

      <Container sx={{ position: "relative", py: { xs: 8, sm: 10 } }}>
        <Grid container spacing={{ xs: 6, md: 8 }}>
          {/* Brand column */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={2.5} sx={{ alignItems: "flex-start" }}>
              <Logo variant="full_white" style={{ margin: "0" }} />

              <Typography
                variant="body2"
                sx={{
                  color: "rgba(255,255,255,0.6)",
                  maxWidth: 340,
                  lineHeight: 1.7,
                }}
              >
                {t("FOOTER.TAGLINE")}
              </Typography>

              <Link
                href="mailto:hello@hirivo.com"
                className="footer-link email-link"
              >
                <AlternateEmail fontSize="small" />
                hello@hirivo.com
              </Link>

              <Stack direction="row" spacing={1.25} sx={{ pt: 0.5 }}>
                {socials.map((s, i) => (
                  <Link
                    key={i}
                    target="_blank"
                    className="footer-social"
                    href={s.href}
                  >
                    {s.icon}
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Grid>

          {/* Link columns */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Grid container spacing={4}>
              {/* PRODUCT */}
              <Grid size={{ xs: 6, sm: 3 }}>
                <Stack spacing={1.25} sx={{ alignItems: "flex-start" }}>
                  <Typography component="h4" className="footer-col-title">
                    {t("FOOTER.PRODUCT")}
                  </Typography>
                  <NavLink
                    route={routes.product}
                    label={t("FOOTER.AI_RECRUITER")}
                  />
                  <NavLink
                    route={routes.tryDemo}
                    label={t("FOOTER.TRY_THE_DEMO")}
                  />
                  <NavLink route={routes.pricing} label={t("FOOTER.PRICING")} />
                  <Link
                    href={withLocale(`${routes.features}/#faq`, locale)}
                    onClick={handleFooterLinkItemClick(
                      `${routes.features}#faq`,
                    )}
                  >
                    {t("FOOTER.FAQS")}
                  </Link>
                </Stack>
              </Grid>

              {/* COMPANY */}
              <Grid size={{ xs: 6, sm: 3 }}>
                <Stack spacing={1.25} sx={{ alignItems: "flex-start" }}>
                  <Typography component="h4" className="footer-col-title">
                    {t("FOOTER.COMPANY")}
                  </Typography>
                  <Link
                    href={routes.external.contact}
                    onClick={handleFooterLinkItemClick(routes.external.contact)}
                  >
                    {t("FOOTER.CONTACT")}
                  </Link>
                  <NavLink
                    route={routes.bookDiscoveryCall}
                    label={t("FOOTER.BOOK_DISCOVERY_CALL")}
                  />
                </Stack>
              </Grid>

              {/* LEGAL */}
              <Grid size={{ xs: 6, sm: 3 }}>
                <Stack spacing={1.25} sx={{ alignItems: "flex-start" }}>
                  <Typography component="h4" className="footer-col-title">
                    {t("FOOTER.LEGAL")}
                  </Typography>
                  <NavLink
                    route={routes.privacyPolicy}
                    label={t("FOOTER.PRIVACY_POLICY")}
                  />
                  <NavLink
                    route={routes.termsAndConditions}
                    label={t("FOOTER.TERMS_AND_CONDITIONS")}
                  />
                  <NavLink route={routes.imprint} label={t("FOOTER.IMPRINT")} />
                </Stack>
              </Grid>

              {/* EXPLORE (landing pages) + GDPR */}
              <Grid size={{ xs: 6, sm: 3 }}>
                <Stack spacing={1.25} sx={{ alignItems: "flex-start" }}>
                  <Typography component="h4" className="footer-col-title">
                    {t("FOOTER.LANDING_PAGES.TITLE")}
                  </Typography>
                  <NavLink
                    route={routes.landingPages.aiAndRecruiting}
                    label={t("FOOTER.LANDING_PAGES.AI_AND_RECRUITING")}
                  />
                  <NavLink
                    route={routes.landingPages.aiRecruiter}
                    label={t("FOOTER.LANDING_PAGES.AI_RECRUITER")}
                  />
                  <NavLink
                    route={routes.landingPages.aiRecruitment}
                    label={t("FOOTER.LANDING_PAGES.AI_RECRUITMENT")}
                  />
                  <NavLink
                    route={routes.landingPages.recruiterAi}
                    label={t("FOOTER.LANDING_PAGES.RECRUITER_AI")}
                  />
                </Stack>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* Gradient hairline above the bottom bar */}
        <Box
          sx={{
            mt: { xs: 6, sm: 8 },
            mb: 3,
            height: "1px",
            width: "100%",
            background:
              "linear-gradient(90deg, rgba(13,148,136,0) 0%, rgba(13,148,136,0.5) 50%, rgba(34,211,238,0) 100%)",
          }}
        />

        {/* Bottom bar */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
        >
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.6)" }}>
            © {new Date().getFullYear()}{" "}
            <Link href={APP_CONSTANTS.APP_URL}>{t("APP_NAME")}</Link>
            {". "}
            {t("FOOTER.ALL_RIGHTS_RESERVED")}
          </Typography>

          <Stack direction="row" spacing={3}>
            <NavLink
              route={routes.privacyPolicy}
              label={t("FOOTER.PRIVACY_POLICY")}
            />
            <NavLink
              route={routes.termsAndConditions}
              label={t("FOOTER.TERMS_AND_CONDITIONS")}
            />
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

export default Footer;
