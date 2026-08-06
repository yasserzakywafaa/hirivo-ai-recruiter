"use client";

import {
  Box,
  Button,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  styled,
} from "@mui/material";
import { CheckOutlined, Close, Loyalty } from "@mui/icons-material";

import PaymentWrapper from "../Payment/Payment";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import { primaryColorOpaqueTen } from "@/src/lib/application/shared/themes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";
import { usePricing } from "./usePricing";
import { useTranslations } from "next-intl";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  textAlign: "left",
  maxWidth: "250px",
}));

interface PricingTableProps {}

const PricingTable: React.FC<PricingTableProps> = () => {
  const t = useTranslations();
  const hasRtl = useLocalDirection();
  const { plansForTable, getPrice, getCurrency } = usePricing();
  const tableFeatures = Object.keys(plansForTable?.[0]?.features || {});
  const {
    store: {
      state: { themeMode },
    },
  } = useApplicationContext();
  const tableBgColorOpaque =
    themeMode === "light" ? primaryColorOpaqueTen : primaryColorOpaqueTen;

  return (
    <>
      <PaymentWrapper />

      <Container
        id="pricing-table"
        sx={{
          pt: { xs: 2, sm: 4 },
          pb: { xs: 2, sm: 4 },
          px: { sm: 1 },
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
            {t("COMPONENTS.PRICING.PRICING_TABLE.TITLE")}
          </Typography>
          <Typography variant="subtitle1" align="center" color="textSecondary">
            {t("COMPONENTS.PRICING.PRICING_TABLE.DESCRIPTION")}
          </Typography>
        </Box>

        <TableContainer
          component={Paper}
          sx={{
            backgroundImage: "none",
            backgroundColor: "transparent",
          }}
        >
          <Table sx={{ minWidth: 900 }} aria-label="pricing table">
            <TableHead>
              <TableRow>
                <StyledTableCell
                  sx={{
                    width: "16%",
                    verticalAlign: "top",
                  }}
                >
                  <Typography component="h3" variant="subtitle1">
                    {t("COMPONENTS.PRICING.PLANS")}
                  </Typography>

                  <Loyalty
                    fontSize="large"
                    color="primary"
                    sx={{ mt: "1rem" }}
                  />
                </StyledTableCell>

                {plansForTable.map((plan) => (
                  <StyledTableCell
                    key={plan.title}
                    sx={{
                      width: "22%",
                      textAlign: hasRtl ? "right" : "left",
                      verticalAlign: "top",
                      backgroundColor:
                        plan.type === SubscriptionPlanEnum.Standard
                          ? tableBgColorOpaque
                          : "transparent",
                    }}
                  >
                    <Box display="flex">
                      <Typography component="h3" variant="h4" color="primary">
                        {plan.title}
                      </Typography>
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
                            variant="h5"
                            sx={{
                              textDecoration: "line-through",
                              color: "gray",
                            }}
                          >
                            {getCurrency(plan.title)}
                            {plan.product.metadata.monthly_discounted_price}
                          </Typography>
                          &nbsp;
                          <Typography component="h4" variant="h5">
                            {getCurrency(plan.title)}
                            {getPrice(plan.product).monthly}
                          </Typography>
                          <Typography component="h4" variant="subtitle1">
                            /{t("COMPONENTS.PRICING.MONTH")}
                          </Typography>
                        </>
                      ) : (
                        <>
                          {plan.type === SubscriptionPlanEnum.Enterprise &&
                          !plan.product ? (
                            <Typography component="h4" variant="h5">
                              {t("COMPONENTS.PRICING.CUSTOM")}
                            </Typography>
                          ) : (
                            <Typography component="h4" variant="h5">
                              {getCurrency(SubscriptionPlanEnum.Basic)}0
                            </Typography>
                          )}
                        </>
                      )}
                    </Box>

                    {plan.subheader && (
                      <Typography component="h4" variant="subtitle2" py={2}>
                        {plan.subheader}
                      </Typography>
                    )}
                    {plan.buttonText ? (
                      <Button
                        variant={plan.buttonVariant}
                        color="primary"
                        size="small"
                        sx={{
                          marginTop: "0.5rem",
                          padding: "4px",
                          width: "100%",
                        }}
                        disabled={!!plan.buttonDisabled}
                        onClick={plan.buttonAction}
                      >
                        {plan.buttonText}
                      </Button>
                    ) : (
                      <></>
                    )}
                  </StyledTableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {tableFeatures.map((feature, index) => (
                <TableRow key={feature}>
                  <StyledTableCell component="th" scope="row">
                    {feature}
                  </StyledTableCell>
                  {plansForTable.map((plan) => {
                    const featureValue = plan.features[feature];
                    let cellContent;

                    if (typeof featureValue === "boolean") {
                      cellContent = featureValue ? (
                        <CheckOutlined color="success" />
                      ) : (
                        <Close color="error" />
                      );
                    } else if (
                      typeof featureValue === "number" ||
                      typeof featureValue === "string"
                    ) {
                      cellContent = featureValue;
                    } else {
                      cellContent = "-";
                    }

                    return (
                      <StyledTableCell
                        key={plan.title}
                        align="center"
                        sx={{
                          textAlign: "center",
                          backgroundColor:
                            plan.type === SubscriptionPlanEnum.Standard
                              ? tableBgColorOpaque
                              : "transparent",
                        }}
                      >
                        {cellContent}
                      </StyledTableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </>
  );
};

export default PricingTable;
