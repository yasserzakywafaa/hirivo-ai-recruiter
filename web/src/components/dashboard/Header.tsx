import * as React from "react";

import NavbarBreadcrumbs from "./NavbarBreadcrumbs";
import Stack from "@mui/material/Stack";

export default function Header() {
  return (
    <Stack
      direction="row"
      sx={{
        display: { xs: "none", md: "flex" },
        width: "100%",
        alignItems: { xs: "flex-start", md: "center" },
        justifyContent: "space-between",
        maxWidth: { sm: "100%", md: "1700px" },
      }}
      spacing={2}
    >
      <NavbarBreadcrumbs />
    </Stack>
  );
}
