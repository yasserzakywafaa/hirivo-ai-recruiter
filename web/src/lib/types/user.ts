import { Plan, Price } from "./payment";

import { Integrations } from "./types";

export interface User {
  _id: string;
  userId: string;
  email: string;
  name: UserName;
  picture: string;
  createdAt: Date;
  lastLogin: Date;
  minutesCounter: number;
  status: UserStatusEnum;
  roles: UserRoleEnum[];
  isPaidUser: boolean;
  subscription: UserSubscription;
  topups?: UserTopup[];
  stripeCustomerId?: string;
  preferences: UserPreferences;
  location?: string;
  timezone?: string;
  companyId: string;
  companyJoinedAt: Date;
  integrations: Integrations;
  invitationCode?: string;
  isGoogleAuth?: boolean;
  isMicrosoftAuth?: boolean;
}

export interface UserName {
  givenName: string;
  familyName: string;
}

export enum UserStatusEnum {
  active = "active",
  blocked = "blocked",
}

export enum UserRoleEnum {
  super_admin = "super_admin",
  admin = "admin",
  editor = "editor",
  user = "user",
  company_admin = "company_admin",
}

export interface UpdateUserInfoData {
  name: UserName;
  email: string;
  picture?: File | string;
  location?: string;
  timezone?: string;
}

export interface UserTopup {
  id: string;
  minutes: number;
  price: number;
  currency: string;
  purchaseDate: Date;
  consumedMinutes: number;
  remainingMinutes: number;
  stripeSessionId: string;
}

export interface UserSubscription {
  id: string | undefined;
  type: SubscriptionPlanEnum;
  startDate: Date;
  endDate: Date;
  paymentHistory?: UserPaymentHistory[];
  plan: Plan;
  price: Price;
  cancel_at: number | null;
  cancel_at_period_end: boolean;
  canceled_at: number | null;
  cancellation_details: CancellationDetails;
  current_period_end: number;
  current_period_start: number;
  maxAllowed: number;
}

export interface CancellationDetails {
  comment: string | null;
  reason:
    | "cancellation_requested"
    | "payment_disputed"
    | "payment_failed"
    | null;
}

export enum SubscriptionPlanEnum {
  Free = "Free",
  Basic = "Basic",
  Standard = "Standard",
  Growth = "Growth",
  Enterprise = "Enterprise",
}

export interface UserPaymentHistory {
  transactionId: string;
  currency: string;
  amount: number;
  date: Date;
}

export interface UserPreferences {
  theme: "system" | "light" | "dark";
  notifications: boolean;
  languagePreference?: string;
}
