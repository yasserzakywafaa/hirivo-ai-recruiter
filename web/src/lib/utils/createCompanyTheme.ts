import { darkTheme, lightTheme } from "@/src/lib/application/shared/themes";

import { createTheme } from "@mui/material/styles";

export const createCompanyTheme = (
  companyColor: string = "#000000",
  mode: "light" | "dark" = "light"
) => {
  const baseTheme = mode === "light" ? lightTheme : darkTheme;

  return createTheme({
    ...baseTheme,
    palette: {
      ...baseTheme.palette,
      primary: {
        ...baseTheme.palette.primary,
        main: companyColor,
      },
    },
    components: {
      ...baseTheme.components,
      MuiButton: {
        ...baseTheme.components?.MuiButton,
        styleOverrides: {
          ...baseTheme.components?.MuiButton?.styleOverrides,
          root: {
            "&:hover": {
              backgroundColor: companyColor,
            },
          },
        },
      },
    },
  });
};
