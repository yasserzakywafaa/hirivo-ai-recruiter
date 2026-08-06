import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import LoaderSpinner from "../Loader/LoaderSpinner";
import PaymentWrapper from "../Payment/Payment";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import Typography from "@mui/material/Typography";
import { primaryColorOpaqueTen } from "@/src/lib/application/shared/themes";
import { usePricing } from "./usePricing";

export const Pricing = () => {
  const { plans, prices, getPrice, getCurrency } = usePricing();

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
            width: { sm: "100%", md: "60%" },
            textAlign: { sm: "left", md: "center" },
          }}
        >
          <Typography component="h2" variant="h4" color="primary">
            Pricing
          </Typography>
        </Box>
        <Grid
          container
          spacing={3}
          alignItems="flex-start"
          justifyContent="center"
        >
          {!prices.length && <LoaderSpinner position="absolute" />}

          {plans.map((plan) => {
            const isStandardPlan = plan.title === SubscriptionPlanEnum.Standard;

            return (
              <Grid size={{ xs: 12, md: 6 }} key={plan.title}>
                <Card
                  sx={{
                    paddingY: 2,
                    paddingX: 1,
                    minHeight: { xs: "", sm: "500px" },
                    flexBasis: "20%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderTop: "3px solid",
                    borderTopColor: "primary.main",
                    backgroundColor: isStandardPlan
                      ? primaryColorOpaqueTen
                      : undefined,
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
                      <Typography component="h3" variant="h4" color="primary">
                        {plan.title}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      {plan.subheader && (
                        <Typography component="h4" variant="body1">
                          {plan.subheader}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "baseline",
                      }}
                    >
                      {plan.product ? (
                        <>
                          <Typography
                            component="h4"
                            variant="h4"
                            sx={{
                              textDecoration: "line-through",
                              color: "gray",
                            }}
                          >
                            {getCurrency(plan.title)}
                            {plan.product.metadata.monthly_discounted_price}
                          </Typography>{" "}
                          &nbsp;
                          <Typography component="h4" variant="h4">
                            {getCurrency(plan.title)}
                            {getPrice(plan.product).monthly}
                          </Typography>
                          <Typography component="h4" variant="h6">
                            /month
                          </Typography>
                        </>
                      ) : (
                        <>
                          {plan.title === SubscriptionPlanEnum.Enterprise &&
                          !plan.product ? (
                            <Typography
                              component="h4"
                              variant="h4"
                              color="primary.main"
                            >
                              Custom
                            </Typography>
                          ) : (
                            <Typography component="h4" variant="h4">
                              {getCurrency(SubscriptionPlanEnum.Basic)}0
                            </Typography>
                          )}
                        </>
                      )}
                    </Box>
                    <Divider
                      sx={{
                        my: 2,
                        opacity: 0.2,
                        borderColor: "grey.500",
                      }}
                    />
                    {plan.features.map((feature) => (
                      <Box
                        key={feature}
                        sx={{
                          gap: 1.5,
                          paddingY: 1,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <CheckCircleRoundedIcon
                          sx={{
                            width: 20,
                            color:
                              plan.title === SubscriptionPlanEnum.Standard
                                ? "primary.light"
                                : "primary.main",
                          }}
                        />
                        <Typography component="span" variant="subtitle2">
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </CardContent>

                  <CardActions>
                    {plan.buttonAction && plan.buttonText && (
                      <Button
                        fullWidth
                        component="button"
                        disabled={!!plan.buttonDisabled}
                        variant={plan.buttonVariant}
                        onClick={plan.buttonAction}
                      >
                        {plan.buttonText}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>
    </>
  );
};
