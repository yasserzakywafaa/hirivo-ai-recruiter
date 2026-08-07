import { createTheme } from "@mui/material/styles";

export const white = "#FFFFFF";
export const lightGrey = "#666666"; // Light Grey
export const charcoal = "#333333"; // Charcoal
export const darkCharcoal = "#121212"; // Dark Charcoal
export const primaryColor = "#0D9488"; // Teal
export const primaryColorOpaqueTen = "#0D94881A"; // Teal 10% Opacity
export const accentColor = "#22D3EE"; // Cyan accent
export const secondaryColor = "#E6FBF7"; // Light Teal
export const brandGradient = "linear-gradient(90deg, #0D9488 0%, #22D3EE 100%)";
export const creamLightColor = "#f6f3ec";
export const darkBackground = "#05070A"; // Dark Grey
export const borderRadius = 12;
export const buttonPadding = "10px 22px";

export const theme = createTheme({
  palette: {
    primary: {
      main: primaryColor,
      contrastText: white,
    },
    secondary: {
      main: secondaryColor,
    },
  },
  typography: {
    fontFamily: "var(--local-primary-font), sans-serif",
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        h1: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
        },
        h2: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.025em",
          lineHeight: 1.1,
        },
        h3: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 600,
          letterSpacing: "-0.02em",
        },
        h4: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 600,
          letterSpacing: "-0.02em",
        },
        h5: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 600,
          letterSpacing: "-0.01em",
        },
        h6: {
          fontFamily: "var(--local-secondary-font), sans-serif",
          fontWeight: 600,
          letterSpacing: "-0.01em",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius,
          padding: buttonPadding,
          boxShadow: "none",
          textTransform: "none",
          "&:hover": {
            boxShadow: "none",
            color: "var(--white-color)",
            backgroundColor: "var(--primary-color)",
            transform: "scale(1.01)",
            transition: "transform 0.3s ease",
          },
          "&.Mui-disabled": {
            opacity: "0.7",
            cursor: "not-allowed",
            backgroundColor: primaryColor,
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
        },
      },
    },
    MuiSpeedDialAction: {
      styleOverrides: {
        fab: {
          border: `1px solid ${primaryColor}`,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          margin: "auto",
        },
      },
    },
  },
});

export const lightTheme = createTheme({
  ...theme,
  palette: {
    ...theme.palette,
    secondary: {
      main: secondaryColor,
      contrastText: primaryColor,
    },
    mode: "light",
    background: {
      default: white,
      paper: white,
    },
    text: {
      primary: charcoal,
      secondary: lightGrey,
    },
    divider: "#D1D5DB",
    action: {
      hover: "rgba(13, 148, 136, 0.08)",
      selected: "rgba(13, 148, 136, 0.12)",
    },
  },
  components: {
    ...theme.components,
    MuiLink: {
      styleOverrides: {
        root: {
          color: charcoal,
          fontWeight: 600,
          "&:visited": {
            color: charcoal,
          },
        },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          color: secondaryColor,
          textDecoration: "underline",
          textDecorationColor: primaryColor,
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundColor: white,
          color: charcoal,
          borderBottom: "1px solid #D1D5DB",
          "&:before": {
            display: "none",
          },
          "&.Mui-expanded": {
            margin: 0,
          },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          color: charcoal,
        },
      },
    },
  },
});

export const darkTheme = createTheme({
  ...theme,
  palette: {
    ...theme.palette,
    secondary: {
      main: "rgba(255, 255, 255, 0.12)",
      contrastText: white,
    },
    mode: "dark",
    background: {
      default: darkBackground,
      paper: "#121820",
    },
    text: {
      primary: "#F3F6FA",
      secondary: "#A8B3C2",
    },
    divider: "rgba(255, 255, 255, 0.14)",
    action: {
      hover: "rgba(255, 255, 255, 0.08)",
      selected: "rgba(255, 255, 255, 0.12)",
    },
  },
  components: {
    ...theme.components,
    MuiLink: {
      styleOverrides: {
        root: {
          color: white,
          fontWeight: 600,
          "&:visited": {
            color: white,
          },
        },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          color: secondaryColor,
          textDecoration: "underline",
          textDecorationColor: primaryColor,
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundColor: "#121820",
          color: "#F3F6FA",
          borderBottom: "1px solid rgba(255, 255, 255, 0.14)",
          "&:before": {
            display: "none",
          },
          "&.Mui-expanded": {
            margin: 0,
          },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          color: "#F3F6FA",
        },
        expandIconWrapper: {
          color: "#A8B3C2",
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          color: "#A8B3C2",
        },
      },
    },
  },
});
