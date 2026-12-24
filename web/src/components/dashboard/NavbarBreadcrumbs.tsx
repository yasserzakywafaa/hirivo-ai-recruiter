"use client";

import * as React from "react";

import { useLocale, useTranslations } from "next-intl";

import Breadcrumbs from "@mui/material/Breadcrumbs";
import MuiLink from "@mui/material/Link";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";
import NextLinkComponent from "next/link";
import Typography from "@mui/material/Typography";
import { getMorphLinkState } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { usePathname } from "next/navigation";
import { withLocale } from "@/src/lib/utils/url";

// Helper function to capitalize the first letter of a string and replace hyphens
const capitalizeSegment = (segment: string): string => {
  if (!segment) return "";
  const replaced = segment.replace(/-/g, " ");
  return replaced.charAt(0).toUpperCase() + replaced.slice(1);
};

const NavbarBreadcrumbs = () => {
  const locale = useLocale();
  const t = useTranslations();
  const pathname = usePathname();
  const pathParts = React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    // Remove the locale segment if it matches the current locale
    if (parts[0] === locale) {
      return parts.slice(1);
    }
    return parts;
  }, [pathname, locale]);

  return (
    <Breadcrumbs
      aria-label="breadcrumb"
      separator={<NavigateNextRoundedIcon fontSize="small" />}
    >
      {/* Handle the case for the root path or an empty pathParts array */}
      {pathParts.length === 0 && (
        <Typography
          variant="body1"
          sx={{ color: "text.primary", fontWeight: 600 }}
        >
          {t("DASHBOARD.TITLE")}
        </Typography>
      )}

      {pathParts.map((part, index) => {
        const isLast = index === pathParts.length - 1;
        const segmentPath = `/${pathParts.slice(0, index + 1).join("/")}`;
        // An id says little: a page opened from a list shows the name that was clicked.
        const displayName =
          getMorphLinkState(withLocale(segmentPath, locale))?.name ??
          decodeURIComponent(capitalizeSegment(part));

        if (isLast) {
          return (
            <Typography
              key={segmentPath}
              variant="body1"
              sx={{ color: "text.primary", fontWeight: 600 }}
            >
              {displayName}
            </Typography>
          );
        }
        return (
          <MuiLink
            key={segmentPath}
            component={NextLinkComponent}
            href={withLocale(segmentPath, locale)}
            variant="body1"
            color="inherit"
            underline="hover"
          >
            {displayName}
          </MuiLink>
        );
      })}
    </Breadcrumbs>
  );
};

export default NavbarBreadcrumbs;
