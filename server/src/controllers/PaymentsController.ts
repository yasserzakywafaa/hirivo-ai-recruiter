import {
  DBCollectionsEnum,
  getDocumentFromDb,
  updateUserInDb,
} from "../models/mongoDb/index";
import { NextFunction, Request, Response } from "express";
import { SubscriptionPlanEnum, User, UserTopup } from "../models/types";

import CONFIG from "./../config";
import { GoogleAnalyticsPayload } from "../models/types/googleAnalystics";
import Stripe from "stripe";
import axios from "axios";
import { getConfigValueByPlan } from "../utils/getConfigValueByPlan";
import { getUserDataById } from "../utils/fetchData";

const {
  IS_DEV,
  STRIPE_TEST_PUB_KEY,
  STRIPE_TEST_SECRET_KEY,
  STRIPE_TEST_WEBHOOK_SECRET,
  STRIPE_LIVE_PUB_KEY,
  STRIPE_LIVE_SECRET_KEY,
  STRIPE_LIVE_WEBHOOK_SECRET,
  GOOGLE_ANALYTICS_MEASUREMENT_ID,
  GOOGLE_ANALYTICS_API_SECRET,
} = CONFIG;
const secretKey = IS_DEV ? STRIPE_TEST_SECRET_KEY : STRIPE_LIVE_SECRET_KEY;
const webhookSecret = IS_DEV
  ? STRIPE_TEST_WEBHOOK_SECRET
  : STRIPE_LIVE_WEBHOOK_SECRET;

const stripe = new Stripe(secretKey ?? "", {
  typescript: true,
});

export const config = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const publishableKey = IS_DEV ? STRIPE_TEST_PUB_KEY : STRIPE_LIVE_PUB_KEY;
  try {
    response.status(200).json({ publishableKey });
  } catch (error: any) {
    next({
      message: `❌ Failed to get Stripe Publishable Key:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getPricesList = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pricesList = await stripe.prices.list({
      active: true,
    });

    response.status(200).json(pricesList.data);
  } catch (error: any) {
    next({
      message: `❌ Failed to get Stripe Prices list:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getProductsListWithPrices = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get all active Products List
    const products = await stripe.products.list({
      active: true,
    });

    // Get Prices list for each Product
    let prices: Stripe.Price[] = [];
    for (let item = 0; item < products.data.length; item++) {
      const product: Stripe.Product = products.data[item];

      const pricesList = await stripe.prices.list({
        product: product.id,
        active: true,
      });

      prices = [...prices, ...pricesList.data];
    }

    // Merge Products list with prices
    const productsWithPrices = products.data.map((product) => {
      return {
        ...product,
        prices: prices.filter((price) => price.product === product.id),
      };
    });

    response.status(200).json(productsWithPrices);
  } catch (error: any) {
    next({
      message: `❌ Failed to get Stripe Product with Prices:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const createCheckoutSession = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const {
    priceId,
    subscriptionPlan,
    userId,
    success_url,
    cancel_url,
    googleAnalyticsClientId,
    isUpgrade,
  } = request.body.metadata ?? {};
  const user = await getUserDataById(userId);

  if (isUpgrade && !user.stripeCustomerId) {
    response.status(400).json({ error: "No Stripe customer ID found" });
    return;
  }

  try {
    // Get existing subscription (if any)
    const existingSubscriptions = await stripe.subscriptions.list({
      customer: user.stripeCustomerId,
      status: "active",
      limit: 1,
    });
    const existingSubscription = existingSubscriptions.data[0];

    // Create a new Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          adjustable_quantity: {
            enabled: false,
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      ui_mode: "hosted",
      // {CHECKOUT_SESSION_ID} is a string literal; do not change it!
      // the actual Session ID is returned in the query parameter when your customer
      // is redirected to the success page.
      success_url,
      cancel_url,
      client_reference_id: userId,
      metadata: {
        userId,
        subscriptionPlan,
        googleAnalyticsClientId,
        isUpgrade,
        existingSubscriptionId: existingSubscription?.id ?? undefined,
      },
      customer: user.stripeCustomerId ?? undefined,
      subscription_data: {
        metadata: {
          userId,
          subscriptionPlan,
          googleAnalyticsClientId,
          isUpgrade,
          existingSubscriptionId: existingSubscription?.id ?? undefined,
        },
      },
      expand: ["subscription"],
    });

    if (CONFIG.IS_PROD) {
      try {
        // Send current session to Google Analytics
        const timeStamp = session.created * 1000;
        const totalAmount = session.amount_total
          ? session.amount_total / 100
          : 0;
        const payload: GoogleAnalyticsPayload = {
          timestamp_micros: timeStamp,
          client_id: googleAnalyticsClientId || "1234567890.987654321",
          non_personalized_ads: true,
          events: [
            {
              name: "begin_checkout",
              params: {
                debug_mode: true,
                value: totalAmount,
                affiliation: undefined,
                transaction_id: undefined,
                currency: session.currency ?? "eur",
                event_timestamp: timeStamp,
                items: [
                  {
                    item_name: subscriptionPlan, // Plan name
                    item_id: priceId,
                    price: totalAmount,
                    quantity: 1,
                    item_category: "Subscription", // Optional: Category of the product
                  },
                ],
              },
            },
          ],
        };
        await sendToGoogleAnalytics(payload);
      } catch (error: any) {
        console.error(
          `❌  Failed to send session data to Google Analytics!`,
          error
        );
      }
    }

    response.json({ sessionId: session.id });
  } catch (error: any) {
    console.error(`❌  Failed to Create Checkout Session!`, {
      errorMessage: error.message,
      errorName: error.name,
    });

    response.status(500).json({ error: error.message });
  }
};

export const createTopupInvoice = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { priceObject, userId, googleAnalyticsClientId } =
    request.body.metadata ?? {};
  const user = await getUserDataById(userId);

  if (!user || !user.stripeCustomerId) {
    response.status(400).json({ error: "No Stripe customer ID found" });
    return;
  }

  try {
    const customer: Stripe.Response<Stripe.Customer | Stripe.DeletedCustomer> =
      await stripe.customers.retrieve(user.stripeCustomerId);
    if (
      customer.deleted ||
      !(
        "invoice_settings" in customer &&
        customer.invoice_settings?.default_payment_method
      )
    ) {
      response.status(400).json({
        error:
          "Customer has no default payment method. Please update your payment methods to top up.",
        action: "update_payment_method",
      });
      return;
    }

    // 1. Get existing subscription
    const existingSubscriptions = await stripe.subscriptions.list({
      customer: user.stripeCustomerId,
      status: "active",
      limit: 1,
    });
    const existingSubscription = existingSubscriptions.data[0];
    const subscriptionPaymentMethod =
      existingSubscription.default_payment_method;

    // 2. Create invoice item for the top-up
    await stripe.invoiceItems.create({
      customer: user.stripeCustomerId,
      amount: priceObject.price * 100,
      currency: priceObject.currency,
      description: `${priceObject.name} | ${priceObject.description}`,
      metadata: {
        userId,
        topup: "true",
        minutes: priceObject.minutes,
        price: priceObject.price,
        name: priceObject.name,
        description: priceObject.description,
        currency: priceObject.currency,
        googleAnalyticsClientId,
        subscriptionPlan: existingSubscription.metadata.subscriptionPlan,
        existingSubscriptionId: existingSubscription?.id ?? undefined,
      },
    });

    // 3. Create and finalize invoice (charge automatically)
    const invoice = await stripe.invoices.create({
      customer: user.stripeCustomerId,
      collection_method: "charge_automatically",
      auto_advance: false,
      default_payment_method:
        (customer.invoice_settings?.default_payment_method as string) ||
        (subscriptionPaymentMethod as string),
      pending_invoice_items_behavior: "include",
      metadata: {
        userId,
        topup: "true",
        minutes: priceObject.minutes,
        price: priceObject.price,
        name: priceObject.name,
        description: priceObject.description,
        currency: priceObject.currency,
        googleAnalyticsClientId,
        subscriptionPlan: existingSubscription.metadata.subscriptionPlan,
        existingSubscriptionId: existingSubscription?.id ?? undefined,
      },
    });

    if (!invoice.default_payment_method) {
      await stripe.invoices.update(invoice.id, {
        default_payment_method: subscriptionPaymentMethod as string,
      });
    }

    // 4. Manually finalize invoice immediately after creation
    await stripe.invoices.finalizeInvoice(invoice.id);

    // 5. Immediately attempt to pay
    const paidInvoice = await stripe.invoices.pay(invoice.id);
    console.log("✅ Paid invoice:", paidInvoice);

    response.json({ invoiceId: invoice.id, status: invoice.status });
  } catch (error: any) {
    console.error(`❌  Failed to Create Topup Invoice!`, {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ error: error.message });
  }
};

export const webhook = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      request.body,
      request.headers["stripe-signature"] as any,
      webhookSecret ?? ""
    );
    await handleWebhookEvents(event);

    response.json({ event, received: true });
  } catch (error) {
    console.error(`❌  Failed to verify Webhook signature!`, error);
    response
      .status(400)
      .send(`❌  Failed to verify Webhook signature! ${error}`);
  }
};

export const handleWebhookEvents = async (
  event: Stripe.Event
): Promise<void> => {
  const { data } = event;
  const type: Stripe.Event.Type = event.type;
  let session: Stripe.Checkout.Session;
  let subscription: Stripe.Subscription;
  let invoice: Stripe.Invoice;
  let paymentMethod: Stripe.PaymentMethod;

  switch (type) {
    // Checkout Session
    case "checkout.session.async_payment_failed":
      session = data.object as Stripe.Checkout.Session;
      console.log(
        "❌ webhook:>>> checkout.session.async_payment_failed!",
        session
      );
      return;
    case "checkout.session.async_payment_succeeded":
      session = data.object as Stripe.Checkout.Session;
      console.log(
        "✅ webhook:>>> checkout.session.async_payment_succeeded!",
        session
      );
      return;
    case "checkout.session.completed":
      session = data.object as Stripe.Checkout.Session;
      console.log("✅ webhook:>>>checkout.session.completed!", session);

      if (session.mode === "subscription") {
        const subscriptionId = session.subscription;
        const customerId = session.customer;

        if (subscriptionId && customerId) {
          const subscription = await stripe.subscriptions.retrieve(
            subscriptionId as string
          );
          const paymentMethodId = subscription.default_payment_method;

          if (paymentMethodId) {
            await stripe.customers.update(customerId as string, {
              invoice_settings: {
                default_payment_method: paymentMethodId as string,
              },
            });
          }
        }
      }

      return;
    case "checkout.session.expired":
      session = data.object as Stripe.Checkout.Session;
      console.log("⚠️ webhook:>>> checkout.session.expired!", session);
      return;

    // Customer Subscription
    case "customer.subscription.created":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "✅ webhook:>>> customer.subscription.created!",
        subscription
      );
      return;
    case "customer.subscription.deleted":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "✅ webhook:>>> customer.subscription.deleted!",
        subscription
      );
      return;
    case "customer.subscription.paused":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "⏸️  webhook:>>> customer.subscription.paused!",
        subscription
      );
      return;
    case "customer.subscription.resumed":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "✅ webhook:>>> customer.subscription.resumed!",
        subscription
      );
      return;
    case "customer.subscription.trial_will_end":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "⚠️ webhook:>>> customer.subscription.trial_will_end!",
        subscription
      );
      return;
    case "customer.subscription.updated":
      subscription = data.object as Stripe.Subscription;
      console.log(
        "✅ webhook:>>> customer.subscription.updated!",
        subscription
      );
      return;

    // Invoice
    case "invoice.payment_action_required":
      invoice = data.object as Stripe.Invoice;
      console.log("⚠️ webhook:>>> invoice.payment_action_required!", invoice);
      return;
    case "invoice.payment_failed":
      invoice = data.object as Stripe.Invoice;
      console.log("❌ webhook:>>> invoice.payment_failed!", invoice);
      return;
    case "invoice.payment_succeeded":
      invoice = data.object as Stripe.Invoice;
      console.log("✅ webhook:>>> invoice.payment_succeeded!", invoice);
      if (invoice.paid) {
        try {
          await handleUpdateUserSubscription(invoice);
        } catch (error) {
          console.error(`❌  Failed to update user subscription!`, error);
        }

        if (invoice.metadata?.topup) {
          try {
            await handleTopupSuccess(invoice);
          } catch (error) {
            console.error(`❌  Failed to handle topup success!`, error);
          }
        }

        if (CONFIG.IS_PROD) {
          try {
            await handleSendSubscriptionToGoogleAnalytics(invoice);
          } catch (error) {
            console.error(
              `❌  Failed to send subscription to Google Analytics!`,
              error
            );
          }
        }
      }

      return;

    // Payment Method
    case "payment_method.automatically_updated":
      paymentMethod = data.object as Stripe.PaymentMethod;
      console.log(
        "✅ webhook:>>> payment_method.automatically_updated!",
        paymentMethod
      );
      return;
    case "payment_method.updated":
      paymentMethod = data.object as Stripe.PaymentMethod;
      console.log("✅ webhook:>>> payment_method.updated!", paymentMethod);
      return;
  }

  return undefined;
};

export const handleUpdateUserSubscription = async (
  invoice: Stripe.Invoice
): Promise<void> => {
  const subscriptionId = invoice.subscription;
  if (!subscriptionId) {
    console.error(`❌  'subscriptionId' is required!`);
    return;
  }

  // Cancel existing subscription in Stripe
  if (
    invoice.subscription_details?.metadata?.isUpgrade === "true" &&
    invoice.subscription_details?.metadata?.existingSubscriptionId
  ) {
    await stripe.subscriptions.update(
      invoice.subscription_details?.metadata?.existingSubscriptionId,
      {
        cancel_at_period_end: true,
      }
    );
  }

  try {
    const subscription = await stripe.subscriptions.retrieve(
      subscriptionId as string
    );
    const subscriptionItem = subscription.items.data[0];

    console.log(`ℹ️ handleUpdateUserSubscription:>>> 1️⃣`, {
      invoice,
      subscriptionId,
      subscription,
      subscriptionItem,
    });

    const user = await getUserDataById(subscription.metadata.userId);
    const planName = subscription.metadata
      .subscriptionPlan as SubscriptionPlanEnum;
    const plansWithApiAccess = [
      SubscriptionPlanEnum.Basic,
      SubscriptionPlanEnum.Standard,
      SubscriptionPlanEnum.Growth,
      SubscriptionPlanEnum.Enterprise,
    ];
    const planHasApiAccess = plansWithApiAccess.includes(planName);

    const userInfoToUpdate: Partial<User> = {
      isPaidUser: true,
      minutesCounter: 0, // Reset general count on new/renewed subscription
      subscription: {
        id: subscriptionId as string,
        type: subscription.metadata.subscriptionPlan as SubscriptionPlanEnum,
        startDate: new Date(subscription.current_period_start * 1000),
        endDate: new Date(subscription.current_period_end * 1000),
        maxAllowed: getConfigValueByPlan(planName as SubscriptionPlanEnum),
        paymentHistory: [],
        paymentStatus: "paid",
        plan: subscriptionItem.plan,
        price: subscriptionItem.price,
        api: planHasApiAccess
          ? {
              apiAccessAllowed: true,
              apiKey: user.subscription?.api?.apiKey ?? "",
            }
          : user.subscription?.api // If no API access, check if user had it before
          ? {
              // Denying API Access but user had it before
              ...user.subscription.api,
              apiAccessAllowed: false,
            }
          : undefined, // If no API access and user never had it, keep api field undefined
      },
      stripeCustomerId: invoice.customer as string,
    };

    console.log("handleUpdateUserSubscription:>>> 2️⃣", {
      user,
      planName,
      userInfoToUpdate,
      paymentHistory: userInfoToUpdate.subscription?.paymentHistory?.[0],
    });

    await updateUserInDb(subscription.metadata.userId, {
      ...userInfoToUpdate,
    });
  } catch (error: any) {
    console.error(`❌  Failed to update User Subscription!`, {
      errorMessage: error.message,
      errorName: error.name,
    });
    return;
  }
};

export const handleTopupSuccess = async (
  invoice: Stripe.Invoice
): Promise<void> => {
  console.log("✅ handleTopupSuccess:>>>", invoice);

  try {
    const userId = invoice.metadata?.userId;
    const minutes = Number(invoice.metadata?.minutes) || 0;
    const price = Number(invoice.metadata?.price) || 0;
    const currency = invoice.metadata?.currency || invoice.currency || "usd";

    if (!userId || !minutes) {
      console.error(
        "❌ handleTopupSuccess: Missing userId or minutes in metadata"
      );
      return;
    }

    const user = await getUserDataById(userId);
    if (!user) {
      console.error("❌ handleTopupSuccess: User not found");
      return;
    }
    if (!user.subscription) {
      console.error("❌ handleTopupSuccess: User has no subscription");
      return;
    }

    // Create new topup record
    const newTopup: UserTopup = {
      id: invoice.id,
      minutes: minutes,
      price: price,
      currency: currency,
      purchaseDate: new Date(),
      consumedMinutes: 0,
      remainingMinutes: minutes,
      stripeInvoiceId: invoice.id,
    };
    // Update user with new topup
    const updatedTopups = [...(user.topups || []), newTopup];
    await updateUserInDb(userId, {
      topups: updatedTopups,
    });

    console.log(
      `✅ handleTopupSuccess: Added ${minutes} topup minutes to user ${user.name.givenName} ${user.name.familyName} with payment of ${price} ${currency}. Total topups: ${updatedTopups.length}`
    );
  } catch (error) {
    console.error(
      "❌ handleTopupSuccess: Failed to update user after top-up",
      error
    );
  }
};

export const handleSendSubscriptionToGoogleAnalytics = async (
  invoice: Stripe.Invoice
): Promise<void> => {
  const subscriptionId = invoice.subscription as string;
  const totalAmount = invoice.total / 100;
  if (!subscriptionId) {
    console.error(`❌  'subscriptionId' is required!`);
    return;
  }
  const payload: GoogleAnalyticsPayload = {
    timestamp_micros: invoice.created * 1000,
    client_id:
      invoice.subscription_details?.metadata?.googleAnalyticsClientId ||
      "1234567890.987654321",
    non_personalized_ads: true,
    events: [
      {
        name: "purchase",
        params: {
          debug_mode: true,
          value: totalAmount,
          affiliation: "Stripe",
          currency: invoice.currency,
          transaction_id: subscriptionId,
          event_timestamp: invoice.created * 1000,
          items: [
            {
              item_name:
                invoice.subscription_details?.metadata?.subscriptionPlan ??
                "Premium", // Plan name
              item_id: subscriptionId,
              price: totalAmount,
              quantity: 1,
              item_category: "Subscription", // Optional: Category of the product
            },
          ],
        },
      },
    ],
  };
  await sendToGoogleAnalytics(payload);
};

export const sendToGoogleAnalytics = async (
  payload: GoogleAnalyticsPayload
): Promise<void> => {
  const POST_URL = CONFIG.GOOGLE_ANALYTICS_TRACKING_URL(
    GOOGLE_ANALYTICS_MEASUREMENT_ID ?? "",
    GOOGLE_ANALYTICS_API_SECRET ?? ""
  );

  console.log("✅ sendToGoogleAnalytics:>>>", POST_URL, payload);

  try {
    const response = await axios.post(POST_URL, payload);
    console.log("ℹ️ GA4 Response:>>>", {
      response: response,
      responseData: response.data,
    });
  } catch (error) {
    console.error(`❌  Failed to send subscription data to Google Analytics!`, {
      error,
    });
    return;
  }
};

export const getCheckoutSessionData = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const sessionId = request.query.sessionId as string;
  const userId = request.query.userId as string;
  if (!sessionId) {
    response.status(400).json({ message: "❌ 'sessionId' is required!" });
    return;
  }

  try {
    const user = await getUserDataById(userId);
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["invoice", "subscription"],
    });
    const subscription = session.subscription as Stripe.Subscription;
    const subscriptionItem = subscription.items.data[0];

    response.status(200).json({ session, subscriptionItem, user });
  } catch (error: any) {
    next({
      message: `❌ Failed to get the Session data:>>> ${error.message}`,
      name: error.name,
    });
  }
};

export const getSubscriptionDetails = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const subscriptionId = request.query.subscriptionId as string;
  if (!subscriptionId) {
    response.status(400).json({ message: "❌ 'subscriptionId' is required!" });
    return;
  }

  try {
    const subscription: Stripe.Subscription =
      await stripe.subscriptions.retrieve(subscriptionId);

    response.status(200).json(subscription);
  } catch (error) {
    response
      .status(500)
      .json({ message: "❌ Failed to get user information!" });
  }
};

export const cancelSubscription = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { subscriptionId, userId, userCounter } = request.body;
  const user = (await getDocumentFromDb(
    userId,
    DBCollectionsEnum.users
  )) as User | null;

  if (!user) {
    response.status(404).json({ error: "❌ User not found" });
    return;
  }

  console.log("ℹ️ cancelSubscription:>>> request.body>>>", {
    subscriptionId,
    userId,
    userCounter,
  });

  try {
    const cancelSubscription = await stripe.subscriptions.update(
      subscriptionId,
      {
        cancel_at_period_end: true,
      }
    );

    // Update User Data
    const updatedUserData: Partial<User> = {
      isPaidUser: false,
      minutesCounter: userCounter,
      subscription: {
        id: cancelSubscription.id,
        type: SubscriptionPlanEnum.Free,
        startDate: new Date(),
        endDate: new Date(),
        paymentStatus: "unpaid",
        plan: cancelSubscription.items.data[0].plan,
        price: cancelSubscription.items.data[0].price,
        maxAllowed: CONFIG.MAX_MINUTES_LIMIT_FREE,
        api: user.subscription?.api ?? undefined,
      },
    };

    console.log("ℹ️ cancelSubscription", {
      maxAllowed: updatedUserData.subscription?.maxAllowed,
    });
    const updatedUser = await updateUserInDb(userId, updatedUserData);

    console.log("ℹ️ cancelSubscription", {
      cancelSubscription,
      updatedUserData,
    });

    response.json({ cancelSubscription, updatedUser });
  } catch (error) {
    console.error("❌ Failed to Cancel Subscription!", {
      error,
    });
    response.status(500).json({ error: "❌ Failed to Cancel Subscription!" });
  }
};

// // Get Customer Billing Details from Stripe
export const getCustomerPaymentMethods = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { stripeCustomerId } = request.params;

  if (!stripeCustomerId) {
    response
      .status(400)
      .json({ message: "❌ 'stripeCustomerId' is required!" });
    return;
  }

  try {
    const paymentMethods: Stripe.Response<
      Stripe.ApiList<Stripe.PaymentMethod>
    > = await stripe.paymentMethods.list({
      customer: stripeCustomerId as string,
      type: "card",
    });

    response.status(200).json(paymentMethods.data);
  } catch (error: any) {
    console.error("❌ Failed to get customer payment methods!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ error: "Failed to get payment methods" });
  }
};

export const getCustomerBillingHistory = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { stripeCustomerId } = request.params;

  if (!stripeCustomerId) {
    response
      .status(400)
      .json({ message: "❌ 'stripeCustomerId' is required!" });
    return;
  }

  try {
    const invoices: Stripe.Response<Stripe.ApiList<Stripe.Invoice>> =
      await stripe.invoices.list({
        customer: stripeCustomerId as string,
        limit: 3,
      });

    response.status(200).json(invoices.data);
  } catch (error: any) {
    console.error("❌ Failed to get customer billing history!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ error: "Failed to get billing history" });
  }
};

export const getDetailedSubscription = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { stripeCustomerId } = request.params;

  if (!stripeCustomerId) {
    response
      .status(400)
      .json({ message: "❌ 'stripeCustomerId' is required!" });
    return;
  }

  try {
    const subscription: Stripe.Response<Stripe.Subscription> =
      await stripe.subscriptions.retrieve(stripeCustomerId as string, {
        expand: [
          "default_payment_method",
          "customer",
          "latest_invoice",
          "latest_invoice.payment_intent",
        ],
      });

    response.status(200).json(subscription);
  } catch (error: any) {
    console.error("❌ Failed to get detailed subscription!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ error: "Failed to get subscription details" });
  }
};

export const createCustomerPortalSession = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  const { stripeCustomerId, returnUrl } = request.body;

  if (!stripeCustomerId) {
    response
      .status(400)
      .json({ message: "❌ 'stripeCustomerId' is required!" });
    return;
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: returnUrl || `${request.headers.origin}/dashboard/billing`,
    });

    response.status(200).json({ url: session.url });
  } catch (error: any) {
    console.error("❌ Failed to create customer portal session!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    response.status(500).json({ error: "Failed to create portal session" });
  }
};

const PaymentsController = {
  config,
  webhook,
  getPricesList,
  getProductsListWithPrices,
  createCheckoutSession,
  createTopupInvoice,
  getCheckoutSessionData,
  getSubscriptionDetails,
  cancelSubscription,
  handleWebhookEvents,
  getCustomerPaymentMethods,
  getCustomerBillingHistory,
  getDetailedSubscription,
  createCustomerPortalSession,
};

export default PaymentsController;
