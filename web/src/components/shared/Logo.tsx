"use client";

import * as React from "react";

import Link from "next/link";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useLocale } from "next-intl";
import { withLocale } from "@/src/lib/utils/url";

interface LogoProps {
  variant?: LogoVariant;
  component?: LogoComponentEnum;
  style?: React.CSSProperties;
}

export enum LogoComponentEnum {
  ANCHOR = "anchor",
  IMAGE = "image",
}

export type LogoVariant = "small" | "full" | "full_dark" | "full_white";

const BRAND_NAME = "Hirivo";

// Reusable rounded-square brand mark with a stylised "H" glyph.
const BrandMark = ({ size = 34 }: { size?: number }) => {
  const gradientId = React.useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="48" y2="48">
          <stop stopColor="#0D9488" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${gradientId})`} />
      <path
        d="M17 13v22M31 13v22M17 24h14"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="3.4" fill="#FFFFFF" />
    </svg>
  );
};

const Logo = (props: LogoProps) => {
  const locale = useLocale();
  const {
    store: {
      state: { themeMode },
    },
  } = useApplicationContext();
  const { variant = "full", component = "image", style } = props;

  const renderByVariant = (variant: LogoVariant) => {
    // Determine wordmark colour by variant / theme.
    const wordColor =
      variant === "full_white"
        ? "#FFFFFF"
        : variant === "full_dark"
          ? "#0F172A"
          : themeMode === "light"
            ? "#0F172A"
            : "#FFFFFF";

    if (variant === "small") {
      return (
        <span
          role="img"
          aria-label={`${BRAND_NAME} logo`}
          style={{ display: "inline-flex", margin: "auto", ...style }}
        >
          <BrandMark size={44} />
        </span>
      );
    }

    return (
      <span
        role="img"
        aria-label={`${BRAND_NAME} logo`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          margin: "auto",
          ...style,
        }}
      >
        <BrandMark size={30} />
        <span
          style={{
            fontFamily: "var(--local-secondary-font), sans-serif",
            fontWeight: 700,
            fontSize: "1.55rem",
            letterSpacing: "-0.02em",
            color: wordColor,
            lineHeight: 1,
          }}
        >
          {BRAND_NAME}
        </span>
      </span>
    );
  };

  if (component === LogoComponentEnum.ANCHOR) {
    return (
      <Link
        href={withLocale(routes.features, locale)}
        style={{ display: "inline-block" }}
      >
        {renderByVariant(variant)}
      </Link>
    );
  }

  return renderByVariant(variant);
};

export default Logo;
