import CONFIG from "../../config";
import { Integrations } from "./integrations";
import { ObjectId } from "mongodb";
import Stripe from "stripe";

export interface User {
  _id?: ObjectId;
  userId: string;
  email: string;
  password?: string;
  name: UserName;
  picture: string;
  createdAt: Date;
  lastLogin: Date;
  minutesCounter: number;
  status: UserStatusEnum;
  roles: UserRoleEnum[];
  isPaidUser: boolean;
  subscription?: UserSubscription;
  topups?: UserTopup[];
  stripeCustomerId?: string;
  preferences?: UserPreferences;
  location?: string;
  timezone?: string;
  integrations?: Integrations;
  companyId: string;
  companyJoinedAt: Date;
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

export interface UserTopup {
  id: string;
  minutes: number;
  price: number;
  currency: string;
  purchaseDate: Date;
  consumedMinutes: number;
  remainingMinutes: number;
  stripeInvoiceId: string;
}

export interface UserSubscription {
  id: string | undefined;
  type: SubscriptionPlanEnum;
  startDate: Date;
  endDate: Date;
  paymentHistory?: UserPaymentHistory[];
  maxAllowed: number;
  paymentStatus: Stripe.Checkout.Session.PaymentStatus;
  plan: Stripe.Plan | undefined;
  price: Stripe.Price | undefined;
  api: UserSubscriptionApi | undefined;
}

export interface UserSubscriptionApi {
  apiAccessAllowed: boolean;
  apiKey: string;
}

export enum SubscriptionPlanEnum {
  Free = "Free",
  Basic = "Basic",
  Standard = "Standard",
  Growth = "Growth",
  Enterprise = "Enterprise",
}

export interface UserType {
  isFreeUser: boolean;
  isPaidUser: boolean;
  isBasicUser: boolean;
  isStandardUser: boolean;
  isGrowthUser: boolean;
  isEnterpriseUser: boolean;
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

export const getInitialUserData = (): Omit<User, "_id"> => {
  return {
    userId: "",
    email: "",
    name: {
      givenName: "",
      familyName: "",
    },
    picture: "",
    createdAt: new Date(),
    lastLogin: new Date(),
    minutesCounter: 0,
    status: UserStatusEnum.active,
    roles: [UserRoleEnum.user],
    isPaidUser: false,
    preferences: {
      theme: "light",
      notifications: false,
      languagePreference: "en",
    },
    subscription: {
      id: "",
      type: SubscriptionPlanEnum.Free,
      startDate: new Date(),
      maxAllowed: CONFIG.MAX_MINUTES_LIMIT_FREE,
      endDate: new Date(),
      paymentStatus: "unpaid",
      plan: undefined,
      price: undefined,
      api: {
        apiAccessAllowed: false,
        apiKey: "",
      },
    },
    companyId: "",
    companyJoinedAt: new Date(),
    invitationCode: undefined,
    isGoogleAuth: false,
    isMicrosoftAuth: false,
  };
};
