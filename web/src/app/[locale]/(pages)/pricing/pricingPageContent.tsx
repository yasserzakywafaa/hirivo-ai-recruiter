"use client";

import { Box, Container, Typography } from "@mui/material";

import FAQ from "@/src/app/features/FAQ";
import { Pricing } from "@/src/components/shared/Pricing/Pricing";
import PricingTable from "@/src/components/shared/Pricing/PricingTable";
import { useDeviceSize } from "@/src/lib/hooks";
import { useTranslations } from "next-intl";

const PricingPageContent = () => {
  const t = useTranslations();
  const { isMobile, isTablet } = useDeviceSize();

  return (
    <Container sx={{ py: 4, mt: 10 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        {t("PAGES.PRICING.SUBTITLE")}
      </Typography>

      <Box sx={{ my: 6 }}>
        {isMobile || isTablet ? <Pricing /> : <PricingTable />}
      </Box>

      <FAQ />
    </Container>
  );
};

export default PricingPageContent;
