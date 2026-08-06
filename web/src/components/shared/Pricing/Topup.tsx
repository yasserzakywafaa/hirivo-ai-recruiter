"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import LoaderLogoDots from "../Loader/LoaderLogo/LoaderLogoDots";
import PaymentWrapper from "../Payment/Payment";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import Typography from "@mui/material/Typography";
import { usePaymentContext } from "../Payment/store/Provider";
import { usePricing } from "./usePricing";
import { useTranslations } from "next-intl";

export const Topup = () => {
  const { topUpOptions, getCurrency } = usePricing();
  const {
    store: {
      state: { isTopupFetching },
    },
  } = usePaymentContext();

  const t = useTranslations("DASHBOARD.PAGES.BILLING.TOPUP");

  return (
    <>
      <PaymentWrapper />

      <Container
        id="pricing-cards"
        sx={{
          pt: { xs: 2, sm: 4 },
          pb: { xs: 2, sm: 4 },
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: { xs: 3, sm: 6 },
        }}
      >
        <Box
          sx={{
            textAlign: { sm: "left", md: "center" },
          }}
        >
          <Typography component="h2" variant="h4" color="primary">
            {t("TITLE")}
          </Typography>
          <Typography variant="subtitle1" align="center" color="textSecondary">
            {t("SUBTITLE")}
          </Typography>
        </Box>
        <Grid
          container
          spacing={1}
          alignItems="flex-start"
          justifyContent="center"
        >
          {topUpOptions.map((option) => {
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={option.label}>
                <Card
                  sx={{
                    paddingY: 2,
                    paddingX: 1,
                    flexBasis: "20%",
                    display: "flex",
                    minHeight: "250px",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderTop: "3px solid",
                    borderTopColor: "primary.main",
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        mb: 1,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography component="h3" variant="h5" color="primary">
                        {option.label}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      {option.description && (
                        <Typography component="h4" variant="body1">
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                  </CardContent>

                  <CardActions>
                    {option.buttonAction && option.buttonText && (
                      <Button
                        fullWidth
                        size="large"
                        component="button"
                        variant="contained"
                        loading={isTopupFetching}
                        loadingIndicator={<LoaderLogoDots />}
                        onClick={option.buttonAction}
                      >
                        {option.buttonText}&nbsp;
                        {getCurrency(option.label as SubscriptionPlanEnum)}
                        {option.price}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <Box sx={{ width: "100%", mt: 2 }}>
          <Alert severity="info">{t("PAYMENT_METHOD_INFO_TEXT")}</Alert>
        </Box>
      </Container>
    </>
  );
};
