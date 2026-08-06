"use client";

import {
  BookDiscoveryCallInitialState,
  getBookDiscoveryCallInitialState,
} from "./state";

import { useState } from "react";

export interface BookDiscoveryCallStore {
  state: BookDiscoveryCallInitialState;
  resetFormState: () => void;
  handleIsFetching: (isFetching: boolean) => void;
  updateBookDiscoveryCallForm: (key: string, value: string) => void;
}

const useBookDiscoveryCallStore = (): BookDiscoveryCallStore => {
  const initialState = getBookDiscoveryCallInitialState();
  const [state, setState] =
    useState<BookDiscoveryCallInitialState>(initialState);

  const handleIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const updateBookDiscoveryCallForm = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      contactForm: {
        ...prev.contactForm,

        [key]: value,
      },
    }));
  };

  const resetFormState = () => {
    setState(initialState);
  };

  return {
    state,
    resetFormState,
    handleIsFetching,
    updateBookDiscoveryCallForm,
  };
};

export default useBookDiscoveryCallStore;
