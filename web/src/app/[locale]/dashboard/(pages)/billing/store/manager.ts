import { BillingHistory, CurrentSubscription, PaymentMethod } from "./state";
import {
  StripeBillingHistory,
  StripePaymentMethod,
  StripeSubscription,
} from "@/src/lib/types/stripe";
import {
  getCompanyAdminUserByCompanyId,
  getCompanyById,
} from "@/src/lib/api/(services)/company";

import { AxiosResponse } from "axios";
import { DashboardBillingStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { usePaymentContext } from "@/src/components/shared/Payment/store/Provider";
import { useRouter } from "next/navigation";

export interface DashboardBillingManager {
  setUp: () => void;
  handleCreateCustomerPortalSession: (
    customerId: string,
    returnUrl?: string
  ) => Promise<string>;
}

export const useDashboardBillingManager = (
  store: DashboardBillingStore
): DashboardBillingManager => {
  const router = useRouter();

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const {
    manager: {
      handleGetCustomerPaymentMethods,
      handleGetCustomerBillingHistory,
      handleGetDetailedSubscription,
    },
  } = usePaymentContext();

  const setUp = async (): Promise<void> => {
    if (!auth.user?._id) {
      return;
    }

    try {
      store.setIsFetching(true);

      const company = auth.user?.companyId
        ? await getCompanyById(auth.user?.companyId)
        : null;
      if (!company) {
        return;
      }

      const companyAdminUser = await getCompanyAdminUserByCompanyId(
        company._id
      );
      store.setStateData({
        ...store.state,
        isFetching: true,
        companyAdminUser,
      });

      if (!companyAdminUser?._id) {
        return;
      }

      let detailedSubscription: StripeSubscription | null = null;
      if (!companyAdminUser.stripeCustomerId) {
        return;
      }

      const paymentMethods: StripePaymentMethod[] =
        await handleGetCustomerPaymentMethods(
          companyAdminUser.stripeCustomerId
        );
      const billingHistory: StripeBillingHistory[] =
        await handleGetCustomerBillingHistory(
          companyAdminUser.stripeCustomerId
        );
      if (companyAdminUser.subscription?.id) {
        detailedSubscription = await handleGetDetailedSubscription(
          companyAdminUser.subscription.id
        );
      }

      const topupMinutes =
        companyAdminUser.topups?.reduce(
          (total, topup) => total + topup.remainingMinutes,
          0
        ) || 0;
      const totalAvailableMinutes =
        companyAdminUser.subscription.maxAllowed + topupMinutes;
      const mappedCurrentSubscription: CurrentSubscription | null =
        detailedSubscription
          ? {
              ...detailedSubscription,
              planName: (detailedSubscription.items.data[0]?.plan.nickname ||
                detailedSubscription.metadata?.subscriptionPlan ||
                "Growth") as SubscriptionPlanEnum,
              nextBillingDate: new Date(
                detailedSubscription.current_period_end * 1000
              ).toISOString(),
              amount:
                (detailedSubscription.items.data[0]?.price.unit_amount || 0) /
                100,
              currency:
                detailedSubscription.items.data[0]?.price.currency || "eur",
              minutesCounter: companyAdminUser.minutesCounter,
              maxAllowed: companyAdminUser.subscription.maxAllowed,
              usagePercentage:
                (companyAdminUser.minutesCounter / totalAvailableMinutes) * 100,
              status: "active" as const,
              // Topup breakdown
              subscriptionMinutes: companyAdminUser.subscription.maxAllowed,
              topupMinutes: topupMinutes,
              totalAvailableMinutes: totalAvailableMinutes,
              hasTopups:
                (companyAdminUser.topups?.reduce(
                  (total, topup) => total + topup.remainingMinutes,
                  0
                ) || 0) > 0,
            }
          : null;
      const mappedPaymentMethods: PaymentMethod[] = paymentMethods.map(
        (method) => ({
          ...method,
          brand: method.card.brand,
          lastFourCardNumber: method.card.last4,
          expiryDate: method.card.exp_month,
          expiryYear: method.card.exp_year,
        })
      );
      const mappedBillingHistory: BillingHistory[] = billingHistory.map(
        (item) => ({
          id: item.id,
          object: item.object,
          lines: item.lines,
          amount_due: item.amount_due,
          amount_paid: item.amount_paid,
          created: item.created,
          currency: item.currency,
          customer: item.customer,
          amount: item.amount_paid / 100,
          customer_email: item.customer_email,
          status: item.status as "paid" | "failed" | "pending",
          date: new Date(item.created * 1000).toISOString(),
          plan: item.lines?.data[0]?.description || "Unknown Plan",
          metadata: item.metadata,
          subscriptionDetails: item.subscription_details,
          subscription_details: item.subscription_details,
        })
      );

      store.setStateData({
        ...store.state,
        stripeCustomerId: companyAdminUser.stripeCustomerId,
        currentSubscription: mappedCurrentSubscription,
        paymentMethod: mappedPaymentMethods,
        billingHistory: mappedBillingHistory,
      });
    } catch (error) {
      console.error("❌ Error setting up billing dashboard:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleCreateCustomerPortalSession = async (
    stripeCustomerId: string,
    returnUrl: string
  ): Promise<string> => {
    try {
      const response: AxiosResponse<{ url: string }> = await axiosInstance.post(
        END_POINTS.PAYMENTS.STRIPE.CUSTOMER_PORTAL
          .CREATE_CUSTOMER_PORTAL_SESSION,
        {
          stripeCustomerId,
          returnUrl,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
          withCredentials: true,
        }
      );

      router.push(response.data.url);

      return response.data.url;
    } catch (error) {
      getAxiosError(error);
      throw new Error(`❌ Failed to create customer portal session! ${error}`);
    }
  };

  return {
    setUp,
    handleCreateCustomerPortalSession,
  };
};
