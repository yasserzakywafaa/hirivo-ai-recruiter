"use client";

import {
  AccessTime,
  CardMembership,
  CheckCircle,
  CreditCard,
  ReceiptLong,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  PricingModalOriginatorEnum,
  PricingModalVariantEnum,
} from "@/src/components/Modals/PricingModal/PricingModal";

import { AnimatedNumber } from "@yasserzakywafaa/client-core/web/motion";
import { CreateCompany } from "@/src/components/dashboard/CreateCompany/CreateCompany";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import PaymentStatusAlert from "./paymentStatusAlert";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import { canManageCompanyBilling } from "@/src/lib/utils/getUserRoles";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardBillingContext } from "../store/Provider";
import { useDashboardCreateCompanyContext } from "@/src/components/dashboard/CreateCompany/store/Provider";
import { useEffect } from "react";
import { usePricingModalContext } from "@/src/components/Modals/PricingModal/store/Provider";
import { useTranslations } from "next-intl";

const DashboardBillingPageContent = () => {
  const t = useTranslations("DASHBOARD.PAGES.BILLING");
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const {
    store: { toggleCreateCompanyComponent },
  } = useDashboardCreateCompanyContext();

  const {
    store: {
      state: {
        companyAdminUser,
        stripeCustomerId,
        currentSubscription,
        billingHistory,
        paymentMethod,
        isFetching,
      },
    },
    manager: { setUp, handleCreateCustomerPortalSession },
  } = useDashboardBillingContext();

  const {
    store: { togglePricingModal },
  } = usePricingModalContext();

  const userHasCompany = auth.user?.companyId;

  useEffect(() => {
    // Show create company component if user doesn't have a company
    if (auth.isAuthenticated && auth.user && !userHasCompany) {
      toggleCreateCompanyComponent();
    } else {
      setUp();
    }
  }, [auth.isAuthenticated, auth.user, userHasCompany]);

  const getBillingHistoryStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "open":
        return "info";
      case "draft":
        return "warning";
      case "uncollectible":
        return "error";
      case "void":
        return "error";

      default:
        return "error";
    }
  };

  const getUsageColor = (percentage: number) => {
    if (percentage < 50) return "success";
    if (percentage < 80) return "warning";
    return "error";
  };

  const handleOnUpgradePlanClick = () => {
    togglePricingModal();
  };

  const handleTopupClick = () => {
    togglePricingModal(
      PricingModalVariantEnum.Topup,
      PricingModalOriginatorEnum.DashboardBilling
    );
  };

  const handleNavigateToCustomerPortal = () => {
    handleCreateCustomerPortalSession(stripeCustomerId);
  };

  const isFreePlan =
    !currentSubscription ||
    currentSubscription.planName === SubscriptionPlanEnum.Free;

  if (isFetching) {
    return <LoaderLogo />;
  }

  return (
    <Box>
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("TITLE")}
      </Typography>

      {userHasCompany ? (
        <>
          {/* Payment Status Alert */}
          <PaymentStatusAlert />

          <Grid container spacing={4}>
            {/* Current Subscription Status */}
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Card sx={{ position: "relative" }}>
                <CardContent sx={{ minHeight: "220px" }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 4,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CardMembership color="primary" />
                      <Typography variant="h6" component="h2">
                        {t("SUBSCRIPTION.TITLE")}
                      </Typography>
                    </Box>

                    <Chip
                      color={
                        isFreePlan
                          ? "info"
                          : currentSubscription?.status === "active"
                          ? "success"
                          : "error"
                      }
                      size="small"
                      label={
                        isFreePlan
                          ? t("SUBSCRIPTION.FREE_PLAN")
                          : currentSubscription?.status.toUpperCase()
                      }
                    />
                  </Box>

                  <Stack
                    direction="row"
                    gap={3}
                    flexWrap="wrap"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="h4"
                      color="primary"
                      gutterBottom
                      minWidth={150}
                    >
                      {isFreePlan
                        ? t("SUBSCRIPTION.FREE_PLAN")
                        : currentSubscription?.planName}
                    </Typography>

                    <Typography variant="h5">
                      {isFreePlan ? "$0" : `$${currentSubscription?.amount}`}
                      {t("SUBSCRIPTION.PER_MONTH")}
                    </Typography>

                    <Alert severity="info" sx={{ gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {isFreePlan
                          ? t("SUBSCRIPTION.NO_UPCOMING_BILLING")
                          : `${t("SUBSCRIPTION.NEXT_BILLING_DATE")}: ${
                              currentSubscription?.nextBillingDate
                                ? new Date(
                                    currentSubscription.nextBillingDate
                                  ).toLocaleDateString()
                                : "N/A"
                            }`}
                      </Typography>
                    </Alert>
                  </Stack>
                </CardContent>

                <Divider sx={{ mt: 2 }} />

                <CardActions>
                  {!canManageCompanyBilling(auth.user) ? (
                    <Tooltip title={t("NO_BILLING_PERMISSION")}>
                      <Button
                        size="large"
                        color="primary"
                        variant="outlined"
                        sx={{ cursor: "not-allowed", opacity: 0.5 }}
                      >
                        {t("SUBSCRIPTION.UPGRADE_PLAN")}
                      </Button>
                    </Tooltip>
                  ) : (
                    <Button
                      size="large"
                      color="primary"
                      variant="contained"
                      disabled={!canManageCompanyBilling(auth.user)}
                      onClick={
                        canManageCompanyBilling(auth.user)
                          ? handleOnUpgradePlanClick
                          : undefined
                      }
                    >
                      {t("SUBSCRIPTION.UPGRADE_PLAN")}
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>

            {/* Billing History */}
            {!isFreePlan && (
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Card>
                  <CardContent sx={{ minHeight: "220px", overflowY: "auto" }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 4,
                        gap: 1,
                      }}
                    >
                      <ReceiptLong color="primary" />
                      <Typography variant="h6" component="h2">
                        {t("BILLING_HISTORY.TITLE")}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.25,
                      }}
                    >
                      {billingHistory.map((item) => {
                        const isTopup =
                          item.metadata?.topup &&
                          item.metadata.topup === "true";

                        return (
                          <Grid
                            container
                            key={item.id}
                            spacing={2}
                            flexWrap="wrap"
                          >
                            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                              <Typography variant="body2" fontWeight="medium">
                                {isTopup ? (
                                  <>
                                    <strong>Topup</strong>
                                    {item.created &&
                                      ` - ${new Date(
                                        item.created * 1000
                                      ).toLocaleDateString()}`}
                                  </>
                                ) : (
                                  <>
                                    <strong>
                                      {item.subscriptionDetails.metadata
                                        ?.subscriptionPlan || "N/A"}
                                    </strong>{" "}
                                    Plan -{" "}
                                    {new Date(item.date).toLocaleDateString()}
                                  </>
                                )}
                              </Typography>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 3, md: 3 }}>
                              <Typography variant="body2" fontWeight="medium">
                                {item.currency.toUpperCase()} {item.amount}
                              </Typography>
                            </Grid>

                            <Grid
                              size={{ xs: 12, sm: 3, md: 3 }}
                              display="flex"
                              justifyContent={{
                                xs: "flex-start",
                                sm: "flex-end",
                                md: "flex-end",
                              }}
                            >
                              <Chip
                                label={item.status.toUpperCase()}
                                color={getBillingHistoryStatusColor(
                                  item.status
                                )}
                                size="small"
                              />
                            </Grid>
                          </Grid>
                        );
                      })}
                    </Box>
                  </CardContent>

                  <Divider sx={{ mt: 2 }} />

                  <CardActions>
                    {!canManageCompanyBilling(auth.user) ? (
                      <Tooltip title={t("NO_BILLING_PERMISSION")}>
                        <Button
                          size="large"
                          color="primary"
                          variant="outlined"
                          sx={{ cursor: "not-allowed", opacity: 0.5 }}
                        >
                          {t("BILLING_HISTORY.VIEW_BILLING_HISTORY")}
                        </Button>
                      </Tooltip>
                    ) : (
                      <Button
                        size="large"
                        color="primary"
                        variant="contained"
                        disabled={!canManageCompanyBilling(auth.user)}
                        onClick={
                          canManageCompanyBilling(auth.user)
                            ? handleNavigateToCustomerPortal
                            : undefined
                        }
                      >
                        {t("BILLING_HISTORY.VIEW_BILLING_HISTORY")}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            )}

            {/* Usage Tracking */}
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Card>
                <CardContent sx={{ minHeight: "220px" }}>
                  <Box
                    display="flex"
                    flexDirection="column"
                    justifyContent="space-between"
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 4,
                      }}
                    >
                      <AccessTime color="primary" />
                      <Typography variant="h6" component="h2">
                        {t("USAGE.TITLE")}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 3 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          <strong>
                            <AnimatedNumber
                              animateOnMount
                              value={Math.round(
                                currentSubscription?.usagePercentage ?? 0
                              )}
                              format={(percent) => `${percent}%`}
                            />
                          </strong>
                          &nbsp;
                          {t("USAGE.MINUTES_USED")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          <AnimatedNumber
                            animateOnMount
                            value={
                              currentSubscription?.minutesCounter ||
                              companyAdminUser?.minutesCounter ||
                              0
                            }
                          />{" "}
                          /{" "}
                          {currentSubscription?.totalAvailableMinutes ||
                            companyAdminUser?.subscription.maxAllowed ||
                            0}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={currentSubscription?.usagePercentage ?? 0}
                        color={
                          getUsageColor(
                            currentSubscription?.usagePercentage ?? 0
                          ) as any
                        }
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {/* Topup Breakdown - Only show if user has topups */}
                    {currentSubscription?.hasTopups && (
                      <Box
                        sx={{
                          p: 1.5,
                          bgcolor: "grey.50",
                          borderRadius: 1,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            mb: 2,
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.primary"
                            fontWeight="medium"
                          >
                            {t("USAGE.MINUTES_BREAKDOWN.TITLE")}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.5,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {t("USAGE.MINUTES_BREAKDOWN.SUBSCRIPTION")}
                            </Typography>
                            <Typography variant="caption" fontWeight="medium">
                              {currentSubscription.subscriptionMinutes}&nbsp;
                              {t("USAGE.MINUTES_BREAKDOWN.MINUTES")}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {t("USAGE.MINUTES_BREAKDOWN.TOPUPS")}
                            </Typography>
                            <Typography
                              variant="caption"
                              fontWeight="medium"
                              color="success.main"
                            >
                              +{currentSubscription.topupMinutes}&nbsp;
                              {t("USAGE.MINUTES_BREAKDOWN.MINUTES")}
                            </Typography>
                          </Box>
                          <Divider sx={{ my: 0.5 }} />
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="caption" fontWeight="medium">
                              {t("USAGE.MINUTES_BREAKDOWN.TOTAL_AVAILABLE")}
                            </Typography>
                            <Typography variant="caption" fontWeight="bold">
                              {currentSubscription.totalAvailableMinutes}&nbsp;
                              {t("USAGE.MINUTES_BREAKDOWN.MINUTES")}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </CardContent>

                {!isFreePlan && <Divider sx={{ mt: 2 }} />}

                <CardActions>
                  {!isFreePlan && (
                    <Box>
                      {!canManageCompanyBilling(auth.user) ? (
                        <Tooltip title={t("NO_BILLING_PERMISSION")}>
                          <Button
                            size="large"
                            color="primary"
                            variant="outlined"
                            sx={{ cursor: "not-allowed", opacity: 0.5 }}
                          >
                            {t("USAGE.TOPUP_MINUTES")}
                          </Button>
                        </Tooltip>
                      ) : (
                        <Button
                          size="large"
                          color="primary"
                          variant="contained"
                          disabled={!canManageCompanyBilling(auth.user)}
                          onClick={
                            canManageCompanyBilling(auth.user)
                              ? handleTopupClick
                              : undefined
                          }
                        >
                          {t("USAGE.TOPUP_MINUTES")}
                        </Button>
                      )}
                    </Box>
                  )}
                </CardActions>
              </Card>
            </Grid>

            {/* Payment Method */}
            {!isFreePlan && (
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Card>
                  <CardContent sx={{ minHeight: "220px" }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 4,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <CreditCard color="primary" />
                        <Typography variant="h6" component="h2">
                          {t("PAYMENT_METHOD.TITLE")}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 2,
                        gap: 1,
                      }}
                    >
                      <CheckCircle color="success" />
                      <Typography variant="body1">
                        {paymentMethod[0]?.brand.toUpperCase()}&nbsp;****
                        <strong>{paymentMethod[0]?.lastFourCardNumber}</strong>
                      </Typography>
                    </Box>

                    <Alert severity="info" sx={{ gap: 1 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        {t("PAYMENT_METHOD.EXPIRES")}:{" "}
                        {paymentMethod[0]?.expiryDate}/
                        {paymentMethod[0]?.expiryYear}
                      </Typography>
                    </Alert>
                  </CardContent>

                  <Divider sx={{ mt: 2 }} />

                  <CardActions>
                    {!canManageCompanyBilling(auth.user) ? (
                      <Tooltip title={t("NO_BILLING_PERMISSION")}>
                        <Button
                          variant="outlined"
                          sx={{ cursor: "not-allowed", opacity: 0.5 }}
                        >
                          {t("PAYMENT_METHOD.UPDATE_PAYMENT_METHOD")}
                        </Button>
                      </Tooltip>
                    ) : (
                      <Button
                        variant="contained"
                        size="large"
                        disabled={!canManageCompanyBilling(auth.user)}
                        onClick={
                          canManageCompanyBilling(auth.user)
                            ? handleNavigateToCustomerPortal
                            : undefined
                        }
                      >
                        {t("PAYMENT_METHOD.UPDATE_PAYMENT_METHOD")}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            )}
          </Grid>
        </>
      ) : (
        <CreateCompany />
      )}
    </Box>
  );
};

export default DashboardBillingPageContent;
