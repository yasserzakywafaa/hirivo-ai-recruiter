"use client";

import {
  CreateCompanyInitialState,
  getCreateCompanyInitialState,
} from "./state";

import { useState } from "react";

export interface CreateCompanyStore {
  state: CreateCompanyInitialState;
  setIsFetching: (isFetching: boolean) => void;
  toggleCreateCompanyComponent: () => void;
  resetFormValues: () => void;
  setMainColor: (mainColor: string) => void;
  setFormValues: (formValues: CreateCompanyInitialState) => void;
  setErrors: (errors: CreateCompanyInitialState["errors"]) => void;
  setSelectedLogoFile: (file: File | null) => void;
  setLogoPreview: (preview: string) => void;
}

const useCreateCompanyStore = (): CreateCompanyStore => {
  const [state, setState] = useState<CreateCompanyInitialState>(
    getCreateCompanyInitialState()
  );

  const setIsFetching = (isFetching: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isFetching,
    }));
  };

  const toggleCreateCompanyComponent = () => {
    setState((prevState) => ({
      ...prevState,
      isVisible: !prevState.isVisible,
    }));
  };

  const setMainColor = (mainColor: string) => {
    setState((prevState) => ({
      ...prevState,
      mainColor,
    }));
  };

  const setFormValues = (formValues: CreateCompanyInitialState) => {
    setState((prevState) => ({
      ...prevState,
      ...formValues,
    }));
  };

  const setErrors = (errors: CreateCompanyInitialState["errors"]) => {
    setState((prevState) => ({
      ...prevState,
      errors,
    }));
  };

  const resetFormValues = () => {
    setState(getCreateCompanyInitialState());
  };

  const setSelectedLogoFile = (file: File | null) => {
    setState((prevState) => ({
      ...prevState,
      selectedLogoFile: file,
    }));
  };

  const setLogoPreview = (preview: string) => {
    setState((prevState) => ({
      ...prevState,
      logoPreview: preview,
    }));
  };

  return {
    state,
    setIsFetching,
    toggleCreateCompanyComponent,
    setMainColor,
    setFormValues,
    resetFormValues,
    setErrors,
    setSelectedLogoFile,
    setLogoPreview,
  };
};

export default useCreateCompanyStore;
