import { Price, Product } from "@/src/lib/types/payment";
import {
  StripeBillingHistory,
  StripePaymentMethod,
  StripeSubscription,
} from "@/src/lib/types/stripe";
import { SubscriptionPlanEnum, User } from "@/src/lib/types/user";

import { AxiosResponse } from "axios";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { PaymentStore } from "./store";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { loadStripe } from "@stripe/stripe-js";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useRouter } from "next/navigation";

export interface PaymentManager {
  setUp: () => void;
  handleGetPublishableKey: () => void;
  handleGetPricesList: () => void;
  handleGetProductsListWithPrices: () => void;
  handleCreateCheckoutSession: (
    priceId: string,
    priceObject: Price,
    plan: SubscriptionPlanEnum,
    user: User | null,
    isUpgrade: boolean
  ) => Promise<void>;
  handleCreateTopupInvoice: (
    minutes: number,
    price: number,
    user: User | null
  ) => Promise<void>;
  handleGetCustomerPaymentMethods: (
    stripeCustomerId: string
  ) => Promise<StripePaymentMethod[]>;
  handleGetCustomerBillingHistory: (
    stripeCustomerId: string
  ) => Promise<StripeBillingHistory[]>;
  handleGetDetailedSubscription: (
    stripeCustomerId: string
  ) => Promise<StripeSubscription>;
}

export const usePaymentManager = (store: PaymentStore): PaymentManager => {
  const {
    store: {
      state: { trackingInfo },
    },
    manager: { handleIsFetching },
  } = useApplicationContext();
  const router = useRouter();
  const setUp = async () => {
    handleGetPublishableKey();
    handleGetPricesList();
    handleGetProductsListWithPrices();
  };

  const handleGetPublishableKey = async (): Promise<any> => {
    try {
      const response: AxiosResponse<
        { publishableKey: string },
        { publishableKey: string }
      > = await axiosInstance.get(END_POINTS.PAYMENTS.CONFIG, {
        headers: {
          "Content-Type": "application/json",
          "X-Custom-Header": new Date().toISOString(),
        },
        withCredentials: true,
      });

      store.setPublishableKey(response.data.publishableKey);

      const stripePromise = await loadStripe(response.data.publishableKey);
      store.setStripePromise(stripePromise);

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(`❌  Failed to get Stripe Publishable Key!  ${error}`);
    }
  };

  const handleGetPricesList = async (): Promise<any> => {
    try {
      const response: AxiosResponse<Price[], Price[]> = await axiosInstance.get(
        END_POINTS.PAYMENTS.GET_PRICES_LIST,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        }
      );

      store.setPrices(response.data);

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(`❌  Failed to get Stripe Prices List!  ${error}`);
    }
  };

  const handleGetProductsListWithPrices = async (): Promise<Product[]> => {
    try {
      const response: AxiosResponse<any> = await axiosInstance.get(
        END_POINTS.PAYMENTS.GET_PRODUCTS_LIST_WITH_PRICES,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        }
      );

      store.setProducts(response.data);

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(
        `❌  Failed to get Stripe Product with Prices!  ${error}`
      );
    }
  };

  const handleCreateCheckoutSession = async (
    priceId: string,
    priceObject: Price,
    subscriptionPlan: SubscriptionPlanEnum,
    user: User | null,
    isUpgrade: boolean
  ): Promise<any> => {
    if (!user) return;

    try {
      // Create a Checkout Session on the server and get the sessionId
      const response: AxiosResponse<{ sessionId: string }> =
        await axiosInstance.post(END_POINTS.PAYMENTS.CREATE_CHECKOUT_SESSION, {
          metadata: {
            priceId,
            priceObject,
            subscriptionPlan,
            userId: user._id,
            success_url: `${
              window.location.origin
            }${routes.dashboard.billing.paymentSuccess(
              "{CHECKOUT_SESSION_ID}"
            )}`,
            cancel_url: `${
              window.location.origin
            }${routes.dashboard.billing.paymentCancel(
              "{CHECKOUT_SESSION_ID}"
            )}`,
            googleAnalyticsClientId: trackingInfo.clientId,
            isUpgrade,
          },
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        });
      const { sessionId } = response.data;

      // Redirect to the Stripe Checkout page
      const stripe = store.state.stripePromise;
      if (!stripe) return;

      const { error } = await stripe.redirectToCheckout({ sessionId });

      handleIsFetching(false);

      if (error) {
        console.error("Error redirecting to Stripe:", error);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      handleIsFetching(false);
    }
  };

  const handleCreateTopupInvoice = async (
    minutes: number,
    price: number,
    user: User | null
  ) => {
    if (!user) return;

    try {
      // Create a top-up invoice on the server and get the invoiceId
      const response: AxiosResponse<{ invoiceId: string; status: string }> =
        await axiosInstance.post(END_POINTS.PAYMENTS.CREATE_TOPUP_INVOICE, {
          metadata: {
            priceObject: {
              minutes,
              price,
              currency: "eur",
              name: `${minutes} minutes`,
              description: "AI Recruiter additional minutes",
            },
            userId: user._id,
            googleAnalyticsClientId: trackingInfo.clientId,
          },
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        });
      const { invoiceId, status } = response.data;

      router.push(
        `${routes.dashboard.billing.paymentSuccess(
          invoiceId
        )}?paymentStatus=${status}&invoiceId=${invoiceId}`
      );
    } catch (error) {
      throw new Error(`❌  Failed to create top-up invoice!  ${error}`);
    } finally {
      handleIsFetching(false);
    }
  };

  // STRIPE
  const handleGetCustomerPaymentMethods = async (stripeCustomerId: string) => {
    try {
      const response: AxiosResponse<StripePaymentMethod[]> =
        await axiosInstance.get(
          END_POINTS.PAYMENTS.STRIPE.GET_PAYMENT_METHODS(stripeCustomerId),
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
            withCredentials: true,
          }
        );

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(`❌  Failed to get Stripe Payment Methods!  ${error}`);
    }
  };

  const handleGetCustomerBillingHistory = async (stripeCustomerId: string) => {
    try {
      const response: AxiosResponse<StripeBillingHistory[]> =
        await axiosInstance.get(
          END_POINTS.PAYMENTS.STRIPE.GET_CUSTOMER_BILLING_HISTORY(
            stripeCustomerId
          ),
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
            withCredentials: true,
          }
        );

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(
        `❌  Failed to get Stripe Customer Billing History!  ${error}`
      );
    }
  };

  const handleGetDetailedSubscription = async (stripeCustomerId: string) => {
    try {
      const response: AxiosResponse<StripeSubscription> =
        await axiosInstance.get(
          END_POINTS.PAYMENTS.STRIPE.GET_DETAILED_SUBSCRIPTION(
            stripeCustomerId
          ),
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
            withCredentials: true,
          }
        );

      return response.data;
    } catch (error) {
      getAxiosError(error);
      throw new Error(
        `❌  Failed to get Stripe Detailed Subscription!  ${error}`
      );
    }
  };

  return {
    setUp,
    handleGetPublishableKey,
    handleGetPricesList,
    handleGetProductsListWithPrices,
    handleCreateCheckoutSession,
    handleCreateTopupInvoice,
    handleGetCustomerPaymentMethods,
    handleGetCustomerBillingHistory,
    handleGetDetailedSubscription,
  };
};
