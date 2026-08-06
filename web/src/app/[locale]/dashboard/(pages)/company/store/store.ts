"use client";

import {
  Company,
  CompanyMember,
  UpdateCompanyData,
} from "@/src/lib/types/company";
import {
  DashboardCompanyInitialState,
  getDashboardCompanyInitialState,
} from "./state";

import { getSlugFromText } from "@/src/lib/utils/stringUtils";
import { useState } from "react";

export interface DashboardCompanyStore {
  state: DashboardCompanyInitialState;
  setIsFetching: (isFetching: boolean) => void;
  setCompany: (company: Company) => void;
  setIsEditing: (isEditing: boolean) => void;
  setFormData: (formData: UpdateCompanyData) => void;
  updateFormField: (field: keyof UpdateCompanyData, value: string) => void;
  setUpdateLoading: (updateLoading: boolean) => void;
  resetFormData: (company: Company | null) => void;
  setUploadingLogo: (uploading: boolean) => void;
  setLogoPreview: (preview: string | null) => void;
  setSelectedLogoFile: (file: File | null) => void;
  clearLogoState: () => void;
  setMembers: (members: CompanyMember[]) => void;
  setMembersLoading: (loading: boolean) => void;
}

const useDashboardCompanyStore = (): DashboardCompanyStore => {
  const initialState = getDashboardCompanyInitialState();
  const [state, setState] =
    useState<DashboardCompanyInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setCompany = (company: Company) => {
    setState((prev) => ({
      ...prev,
      company,
    }));
  };

  const setIsEditing = (isEditing: boolean) => {
    setState((prev) => ({
      ...prev,
      isEditing,
    }));
  };

  const setFormData = (formData: UpdateCompanyData) => {
    setState((prev) => ({
      ...prev,
      formData,
    }));
  };

  const updateFormField = (field: keyof UpdateCompanyData, value: string) => {
    setState((prev) => ({
      ...prev,
      formData: {
        ...prev.formData,
        [field]: value,
        slug: field === "name" ? getSlugFromText(value) : prev.formData.slug,
      },
    }));
  };

  const setUpdateLoading = (updateLoading: boolean) => {
    setState((prev) => ({
      ...prev,
      updateLoading,
    }));
  };

  const resetFormData = (company: Company | null) => {
    setState((prev) => ({
      ...prev,
      formData: {
        name: company?.name || "",
        slug: company?.slug || "",
        description: company?.description || "",
        website: company?.website || "",
        mainColor: company?.mainColor || "#000000",
        logo: company?.logo ? new File([], company.logo) : undefined,
      },
    }));
  };

  const setUploadingLogo = (uploading: boolean) => {
    setState((prev) => ({
      ...prev,
      uploadingLogo: uploading,
    }));
  };

  const setLogoPreview = (preview: string | null) => {
    setState((prev) => ({
      ...prev,
      logoPreview: preview,
    }));
  };

  const setSelectedLogoFile = (file: File | null) => {
    setState((prev) => ({
      ...prev,
      selectedLogoFile: file,
    }));
  };

  const clearLogoState = () => {
    setState((prev) => ({
      ...prev,
      logoPreview: null,
      selectedLogoFile: null,
      formData: { ...prev.formData, logo: undefined },
    }));
  };

  const setMembers = (members: CompanyMember[]) => {
    setState((prev) => ({
      ...prev,
      members,
    }));
  };

  const setMembersLoading = (loading: boolean) => {
    setState((prev) => ({
      ...prev,
      membersLoading: loading,
    }));
  };

  return {
    state,
    setIsFetching,
    setCompany,
    setIsEditing,
    setFormData,
    updateFormField,
    setUpdateLoading,
    resetFormData,
    setUploadingLogo,
    setLogoPreview,
    setSelectedLogoFile,
    clearLogoState,
    // Members functions
    setMembers,
    setMembersLoading,
  };
};

export default useDashboardCompanyStore;
