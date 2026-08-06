"use client";

import { Box, Button, Paper, Snackbar, Stack, Typography } from "@mui/material";
import { getCookie, setCookie } from "@/src/lib/utils/cookies";
import { useEffect, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

const CookiePolicy = () => {
  const t = useTranslations();
  const {
    store: {
      state: {
        cookiesProps: { showCookieBanner },
      },
    },
  } = useApplicationContext();
  const [visible, setVisible] = useState(showCookieBanner);
  const {
    COOKIE_POLICY_KEY,
    COOKIE_POLICY_VALUE_ACCEPTED,
    COOKIE_POLICY_VALUE_REJECTED,
  } = APP_CONSTANTS.COOKIES;

  useEffect(() => {
    const consentGiven = getCookie(COOKIE_POLICY_KEY);

    if (consentGiven) {
      setVisible(false);
    } else if (!showCookieBanner) {
      setVisible(false);
    } else {
      setVisible(true);
    }
  }, [showCookieBanner]);

  const handleAccept = () => {
    setCookie(
      COOKIE_POLICY_KEY,
      COOKIE_POLICY_VALUE_ACCEPTED,
      365 // Store cookie for 365 days
    );
    setVisible(false);
  };

  const handleReject = () => {
    setCookie(
      COOKIE_POLICY_KEY,
      COOKIE_POLICY_VALUE_REJECTED,
      365 // Store cookie for 365 days
    );
    setVisible(false);
    // Optionally disable analytics/tracking here
  };

  return (
    <Snackbar open={visible} className="cookie-policy-banner">
      <Paper
        className="cookie-policy-content"
        sx={{
          padding: 2,
          overflow: "hidden",
          position: "relative",
          maxWidth: { xs: "100%", sm: "60%", md: "50%" },
        }}
      >
        <Box
          component="span"
          sx={{
            zIndex: 1,
            opacity: 0.25,
            bottom: "auto",
            top: "-2.5rem",
            right: "-5rem",
            fontSize: "11rem",
            position: "absolute",
            pointerEvents: "none",
          }}
        >
          🍪
        </Box>

        <Typography component="p" variant="body1" pb="1rem">
          {t("COOKIES_BANNER.TEXT")}
        </Typography>

        <Stack
          direction="row"
          flexWrap="wrap"
          gap={2}
          justifyContent="flex-start"
          className="cookie-policy-actions"
        >
          <Button variant="contained" color="primary" onClick={handleAccept}>
            {t("COOKIES_BANNER.ACCEPT")}
          </Button>
          <Button variant="outlined" color="primary" onClick={handleReject}>
            {t("COOKIES_BANNER.REJECT")}
          </Button>
        </Stack>
      </Paper>
    </Snackbar>
  );
};

export default CookiePolicy;
