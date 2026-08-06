"use client";

import {
  BillingHistory,
  DashboardBillingInitialState,
  PaymentMethod,
  getDashboardBillingInitialState,
} from "./state";

import { useState } from "react";

export interface DashboardBillingStore {
  state: DashboardBillingInitialState;
  setStateData: (data: DashboardBillingInitialState) => void;
  setIsFetching: (isFetching: boolean) => void;
  setCurrentSubscription: (
    sub: DashboardBillingInitialState["currentSubscription"]
  ) => void;
  setBillingHistory: (history: BillingHistory[]) => void;
  setPaymentMethods: (paymentMethods: PaymentMethod[]) => void;
}

const useDashboardBillingStore = (): DashboardBillingStore => {
  const initialState = getDashboardBillingInitialState();
  const [state, setState] =
    useState<DashboardBillingInitialState>(initialState);

  const setStateData = (data: DashboardBillingInitialState) => {
    setState((prev) => ({
      ...prev,
      ...data,
    }));
  };

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setCurrentSubscription = (
    sub: DashboardBillingInitialState["currentSubscription"]
  ) => {
    setState((prev) => ({
      ...prev,
      currentSubscription: sub,
    }));
  };

  const setBillingHistory = (history: BillingHistory[]) => {
    setState((prev) => ({
      ...prev,
      billingHistory: history.map((item) => ({
        ...item,
        plan: item.plan,
        date: item.date,
        amount: item.amount,
        currency: item.currency,
        status: item.status,
      })),
    }));
  };

  const setPaymentMethods = (paymentMethods: PaymentMethod[]) => {
    setState((prev) => ({
      ...prev,
      paymentMethods,
    }));
  };

  return {
    state,
    setStateData,
    setIsFetching,
    setCurrentSubscription,
    setBillingHistory,
    setPaymentMethods,
  };
};

export default useDashboardBillingStore;
