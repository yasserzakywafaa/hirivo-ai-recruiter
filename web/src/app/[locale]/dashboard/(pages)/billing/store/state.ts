import {
  StripeBillingHistory,
  StripePaymentMethod,
  StripeSubscription,
} from "@/src/lib/types/stripe";
import { SubscriptionPlanEnum, User } from "@/src/lib/types/user";

export interface BillingHistory extends StripeBillingHistory {
  id: string;
  plan: string;
  date: string; // ISO string
  amount: number;
  currency: string;
  status: "paid" | "failed" | "pending";
  subscriptionDetails: {
    metadata: {
      subscriptionPlan: SubscriptionPlanEnum;
      userId: string;
      topup: string;
    };
  };
}

export interface PaymentMethod extends StripePaymentMethod {
  brand: string;
  lastFourCardNumber: string;
  expiryDate: number;
  expiryYear: number;
}

export interface CurrentSubscription extends StripeSubscription {
  planName: SubscriptionPlanEnum;
  nextBillingDate: string;
  amount: number;
  currency: string;
  minutesCounter: number;
  maxAllowed: number;
  usagePercentage: number;
  status: "active" | "inactive" | "canceled";
  // Topup breakdown
  subscriptionMinutes: number;
  topupMinutes: number;
  totalAvailableMinutes: number;
  hasTopups: boolean;
}

export interface DashboardBillingInitialState {
  isFetching: boolean;
  stripeCustomerId: string;
  companyAdminUser: User | null;
  currentSubscription: CurrentSubscription | null;
  billingHistory: BillingHistory[];
  paymentMethod: PaymentMethod[];
}

export const getDashboardBillingInitialState =
  (): DashboardBillingInitialState => ({
    isFetching: false,
    stripeCustomerId: "",
    companyAdminUser: null,
    currentSubscription: null,
    billingHistory: [],
    paymentMethod: [],
  });
