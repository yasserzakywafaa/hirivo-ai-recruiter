"use client";

import {
  CompanyJoinStatus,
  CreateCompanyData,
  CreateCompanyResponse,
} from "@/src/lib/types/company";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { AxiosResponse } from "axios";
import { CreateCompanyStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface CreateCompanyManager {
  handleCreateCompany: (data: CreateCompanyData) => Promise<void>;
}

export const useCreateCompanyManager = (
  store: CreateCompanyStore
): CreateCompanyManager => {
  const t = useTranslations("DASHBOARD.CREATE_COMPANY");
  const {
    store: { state: appState },
    manager: { handleSetAuthInfo, handleFetchUserInfo },
  } = useApplicationContext();

  const handleCreateCompany = async (
    data: CreateCompanyData
  ): Promise<void> => {
    store.setIsFetching(true);

    try {
      const createFormData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value && key !== "logo") {
          createFormData.append(key, value);
        }
      });

      if (data.logo) {
        createFormData.append(APP_CONSTANTS.REQUEST_FILE_NAME, data.logo);
      }

      const companyResponse: AxiosResponse<CreateCompanyResponse> =
        await axiosInstance.post(END_POINTS.COMPANIES.CREATE, createFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

      const { name, joinStatus } = companyResponse.data;

      if (appState.auth.user?._id) {
        const updatedUser = await handleFetchUserInfo(appState.auth.user._id);
        handleSetAuthInfo({
          isAuthenticated: true,
          user: updatedUser,
        });
      }

      let successMessage = "";
      switch (joinStatus) {
        case CompanyJoinStatus.CREATED_AS_ADMIN:
          successMessage = t("MESSAGES.CREATED_AS_ADMIN", {
            companyName: name,
          });
          break;
        case CompanyJoinStatus.JOINED_AS_ADMIN:
          successMessage = t("MESSAGES.JOINED_AS_ADMIN", { companyName: name });
          break;
        case CompanyJoinStatus.JOINED_AS_MEMBER:
          successMessage = t("MESSAGES.JOINED_AS_MEMBER", {
            companyName: name,
          });
          break;
        default:
          successMessage = t("MESSAGES.CREATED_AS_ADMIN", {
            companyName: name,
          });
      }

      Notify({
        content: successMessage,
        type: ToastTypes.Success,
      });
    } catch (error: any) {
      console.error("❌ Failed to create/join company:", error);

      let errorMessage = "❌ Failed to create/join company";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Notify({
        content: errorMessage,
        type: ToastTypes.Error,
      });

      throw new Error(errorMessage);
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    handleCreateCompany,
  };
};
