import LocalFont from "next/font/local";

// Body / UI text — Inter (variable weight axis 100–900)
export const localPrimaryFont = LocalFont({
  src: [
    {
      path: "../../../public/fonts/Inter/Inter-VariableFont.woff2",
      style: "normal",
      weight: "100 900",
    },
  ],
  display: "swap",
  variable: "--local-primary-font",
});

// Display / headings — Space Grotesk (variable weight axis 300–700)
export const localSecondaryFont = LocalFont({
  src: [
    {
      path: "../../../public/fonts/Space-Grotesk/SpaceGrotesk-VariableFont.woff2",
      style: "normal",
      weight: "300 700",
    },
  ],
  display: "swap",
  variable: "--local-secondary-font",
});
