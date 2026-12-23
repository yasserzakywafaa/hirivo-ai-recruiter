import express, { Router } from "express";

import END_POINTS from "../models/endpoints";
import PaymentsController from "../controllers/PaymentsController";
import { authenticateToken } from "../middleware/authMiddleware";
import { requireBillingAccess } from "../middleware/roleAuthMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const paymentsRouter = Router();

// Define API routes
paymentsRouter.get(END_POINTS.PAYMENTS.CONFIG, PaymentsController.config);

paymentsRouter.get(
  END_POINTS.PAYMENTS.GET_PRICES_LIST,
  PaymentsController.getPricesList
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.GET_PRODUCTS_LIST_WITH_PRICES,
  PaymentsController.getProductsListWithPrices
);

paymentsRouter.post(
  END_POINTS.PAYMENTS.CREATE_CHECKOUT_SESSION,
  authenticateToken,
  requireBillingAccess,
  asyncHandler(PaymentsController.createCheckoutSession)
);

paymentsRouter.post(
  END_POINTS.PAYMENTS.CREATE_TOPUP_INVOICE,
  authenticateToken,
  requireBillingAccess,
  asyncHandler(PaymentsController.createTopupInvoice)
);

paymentsRouter.post(
  END_POINTS.PAYMENTS.WEBHOOK,
  express.raw({ type: "application/json" }),
  PaymentsController.webhook
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.GET_CHECKOUT_SESSION_DATA,
  authenticateToken,
  PaymentsController.getCheckoutSessionData
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.GET_SUBSCRIPTION_DETAILS,
  authenticateToken,
  PaymentsController.getSubscriptionDetails
);

paymentsRouter.post(
  END_POINTS.PAYMENTS.CANCEL_SUBSCRIPTION,
  authenticateToken,
  requireBillingAccess,
  express.raw({ type: "application/json" }),
  asyncHandler(PaymentsController.cancelSubscription)
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.STRIPE.GET_PAYMENT_METHODS(":stripeCustomerId"),
  authenticateToken,
  PaymentsController.getCustomerPaymentMethods
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.STRIPE.GET_CUSTOMER_BILLING_HISTORY(":stripeCustomerId"),
  authenticateToken,
  PaymentsController.getCustomerBillingHistory
);

paymentsRouter.get(
  END_POINTS.PAYMENTS.STRIPE.GET_DETAILED_SUBSCRIPTION(":stripeCustomerId"),
  authenticateToken,
  PaymentsController.getDetailedSubscription
);

// Customer Portal
paymentsRouter.post(
  END_POINTS.PAYMENTS.STRIPE.CUSTOMER_PORTAL.CREATE_CUSTOMER_PORTAL_SESSION,
  authenticateToken,
  PaymentsController.createCustomerPortalSession
);

export default paymentsRouter;
