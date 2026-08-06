"use client";

import {
  MicrosoftAuthInitialState,
  getMicrosoftAuthInitialState,
} from "./state";

import { useState } from "react";

export interface MicrosoftAuthStore {
  state: MicrosoftAuthInitialState;
  setIsFetching: (isFetching: boolean) => void;
  updateState: (
    key: keyof MicrosoftAuthInitialState,
    newValue: MicrosoftAuthInitialState[keyof MicrosoftAuthInitialState]
  ) => void;
}

const useMicrosoftAuthStore = (): MicrosoftAuthStore => {
  const initialState = getMicrosoftAuthInitialState();
  const [state, setState] = useState<MicrosoftAuthInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isFetching,
    }));
  };

  const updateState = (
    key: keyof MicrosoftAuthInitialState,
    newValue: MicrosoftAuthInitialState[keyof MicrosoftAuthInitialState]
  ) => {
    setState((prevState) => ({
      ...prevState,
      [key]: newValue,
    }));
  };

  return {
    state,
    setIsFetching,
    updateState,
  };
};

export default useMicrosoftAuthStore;
