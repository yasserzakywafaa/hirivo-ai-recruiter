import { SubscriptionPlanEnum } from "./user";

// Define the types manually based on what you need
export interface StripePaymentMethod {
  id: string;
  object: "payment_method";
  allow_redisplay?: string;
  billing_details?: {
    address?: {
      city: string | null;
      country: string | null;
      line1: string | null;
      line2: string | null;
      postal_code: string | null;
      state: string | null;
    };
    email?: string | null;
    name?: string | null;
    phone?: string | null;
    tax_id?: string | null;
  };
  card: {
    brand: string;
    checks?: {
      address_line1_check: string | null;
      address_postal_code_check: string | null;
      cvc_check: string | null;
    };
    country?: string;
    display_brand?: string;
    exp_month: number;
    exp_year: number;
    fingerprint?: string;
    funding?: string;
    generated_from?: string | null;
    last4: string;
    networks?: {
      available: string[];
      preferred: string | null;
    };
    regulated_status?: string;
    three_d_secure_usage?: {
      supported: boolean;
    };
    wallet?: string | null;
  };
  created: number;
  customer?: string;
  livemode: boolean;
  metadata: Record<string, any>;
  type: string;
}

export interface StripeBillingHistory {
  id: string;
  object: "invoice";
  amount_paid: number;
  amount_due: number;
  status: string;
  lines: {
    data: {
      description: string;
    }[];
  };
  metadata: Record<string, any>;
  created: number;
  currency: string;
  customer: string;
  customer_email: string;
  subscription_details: {
    metadata: {
      subscriptionPlan: SubscriptionPlanEnum;
      userId: string;
      topup: string;
    };
  };
}

export interface StripeCustomer {
  id: string;
  object: "customer";
  email: string;
  name: string;
  phone?: string | null;
  address?: {
    city: string | null;
    country: string | null;
    line1: string | null;
    line2: string | null;
    postal_code: string | null;
    state: string | null;
  };
  created: number;
  currency: string;
  livemode: boolean;
  metadata: Record<string, any>;
}

export interface StripePlan {
  id: string;
  object: "plan";
  active: boolean;
  amount: number;
  amount_decimal: string;
  currency: string;
  interval: string;
  interval_count: number;
  product: string;
  usage_type: string;
  nickname?: string;
  created: number;
  livemode: boolean;
  metadata: Record<string, any>;
}

export interface StripeSubscriptionItem {
  id: string;
  object: "subscription_item";
  created: number;
  current_period_end: number;
  current_period_start: number;
  quantity: number;
  subscription: string;
  plan: StripePlan;
  price: {
    id: string;
    object: "price";
    active: boolean;
    currency: string;
    unit_amount: number;
    unit_amount_decimal: string;
    recurring: {
      interval: string;
      interval_count: number;
      usage_type: string;
    };
    type: string;
  };
}

export interface StripeSubscription {
  id: string;
  object: "subscription";
  status: string;
  current_period_end: number;
  current_period_start: number;
  created: number;
  currency: string;
  livemode: boolean;
  metadata: Record<string, any>;

  // Customer information
  customer: string | StripeCustomer;

  // Billing information
  collection_method: string;
  cancel_at_period_end: boolean;
  canceled_at?: number | null;
  cancel_at?: number | null;

  // Payment method
  default_payment_method?: string | StripePaymentMethod;

  // Subscription items
  items: {
    object: "list";
    data: StripeSubscriptionItem[];
    has_more: boolean;
    total_count: number;
    url: string;
  };

  // Latest invoice
  latest_invoice?: {
    id: string;
    object: "invoice";
    amount_due: number;
    amount_paid: number;
    status: string;
    currency: string;
    created: number;
    customer: string;
    customer_email: string;
    customer_name: string;
    paid: boolean;
    hosted_invoice_url?: string;
    invoice_pdf?: string;
  };

  // Trial information
  trial_end?: number | null;
  trial_start?: number | null;

  // Billing cycle
  billing_cycle_anchor: number;
  start_date: number;

  // Plan information (legacy, prefer items)
  plan?: StripePlan;
  quantity?: number;
}
