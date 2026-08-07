import { Container, Typography } from "@mui/material";

import { getTranslations } from "next-intl/server";

const Description = async () => {
  const t = await getTranslations();

  return (
    <Container
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        my: 10,
        gap: 2,
      }}
    >
      <Typography
        component="h2"
        variant="h2"
        textAlign="center"
        sx={{
          color: "var(--landing-text-primary)",
          fontSize: { xs: "2rem", sm: "3rem", md: "4rem" },
        }}
      >
        {t("DESCRIPTION.HEADER")}
      </Typography>

      <Typography
        component="h6"
        variant="h6"
        textAlign="center"
        sx={{ color: "var(--landing-text-secondary)" }}
      >
        {t("DESCRIPTION.SUBHEADER")}
      </Typography>
    </Container>
  );
};

export default Description;
