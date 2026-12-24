import {
  Company,
  CompanyMember,
  UpdateCompanyData,
} from "@/src/lib/types/company";

import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ApiResponse } from "@/src/lib/types/types";
import { DashboardCompanyStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { getCompanyMembers } from "@/src/lib/api/(services)/company";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardMenuContext } from "@/src/components/dashboard/menu/store/Provider";

export interface DashboardCompanyManager {
  setUp: () => void;
  fetchCompany: (companyId: string) => Promise<Company>;
  updateCompany: (
    companyId: string,
    updateData: UpdateCompanyData
  ) => Promise<Company>;
  handleLogoUpload: (file: File) => void;
  /** True when saved; an error is shown to the user. */
  handleSave: () => Promise<boolean>;
  handleCancel: () => void;
  handleEditToggle: () => void;
  handleFetchCompanyMembers: (companyId: string) => Promise<CompanyMember[]>;
}

export const useDashboardCompanyManager = (
  store: DashboardCompanyStore
): DashboardCompanyManager => {
  const {
    store: {
      state: { auth },
    },
    manager: { handleFetchUserInfo },
  } = useApplicationContext();
  const {
    store: { setCompany: setCompanyInDashboardMenu },
  } = useDashboardMenuContext();

  const setUp = async (): Promise<void> => {
    try {
      store.setIsFetching(true);

      const userInfo = await handleFetchUserInfo(auth.user?._id || "");

      if (userInfo?.companyId) {
        const company = await fetchCompany(userInfo?.companyId);
        store.setFormData({
          name: company.name,
          slug: company.slug,
          logo: company.logo ? new File([], company.logo) : undefined,
          website: company.website,
          description: company.description,
          mainColor: company.mainColor,
        });

        await handleFetchCompanyMembers(userInfo.companyId);
      }
    } catch (error) {
      console.error("❌ Error setting up company dashboard:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const fetchCompany = async (companyId: string): Promise<Company> => {
    try {
      const companyResponse = await axiosInstance.get<ApiResponse<Company>>(
        END_POINTS.COMPANIES.GET_BY_ID(companyId)
      );

      store.setCompany(companyResponse.data.results);

      return companyResponse.data.results;
    } catch (error) {
      throw error;
    }
  };

  const updateCompany = async (
    companyId: string,
    updateData: UpdateCompanyData
  ): Promise<Company> => {
    try {
      store.setUpdateLoading(true);

      const response = await axiosInstance.put<ApiResponse<Company>>(
        END_POINTS.COMPANIES.UPDATE(companyId),
        updateData
      );

      const updatedCompany = response.data.results;
      store.setCompany(updatedCompany);
      setCompanyInDashboardMenu(updatedCompany);

      return updatedCompany;
    } catch (error) {
      throw error;
    } finally {
      store.setUpdateLoading(false);
    }
  };

  const handleLogoUpload = (file: File) => {
    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      alert("File size must be less than 5MB");
      return;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);

    // Update store
    store.setSelectedLogoFile(file);
    store.setLogoPreview(previewUrl);
  };

  const handleSave = async (): Promise<boolean> => {
    const { company, formData, selectedLogoFile } = store.state;
    if (!company?._id) return false;

    try {
      store.setIsFetching(true);
      const updateFormData = new FormData();

      // Add text fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value && key !== "logo" && key !== "_id" && key !== "createdAt") {
          updateFormData.append(key, value);
        }
      });

      // Add logo file if selected
      if (selectedLogoFile) {
        updateFormData.append(
          APP_CONSTANTS.REQUEST_FILE_NAME,
          selectedLogoFile
        );
        updateFormData.append("logoOperation", "update");
      } else if (formData.logo === undefined && company.logo) {
        // User explicitly removed the logo (clearLogo was called)
        updateFormData.append("logoOperation", "remove");
      }

      // Single API call handles everything
      const response = await axiosInstance.put<ApiResponse<Company>>(
        END_POINTS.COMPANIES.UPDATE(company._id),
        updateFormData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      const updatedCompany = response.data.results;

      store.setCompany(updatedCompany);
      store.clearLogoState();
      store.setFormData({
        ...updatedCompany,
        logo: updatedCompany.logo
          ? new File([], updatedCompany.logo)
          : undefined,
      });
      setCompanyInDashboardMenu(updatedCompany);
      store.setIsEditing(false);
      return true;
    } catch (error) {
      Notify({ type: ToastTypes.Error, content: getAxiosError(error) });
      return false;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleCancel = () => {
    const { company } = store.state;
    store.setIsEditing(false);
    store.clearLogoState();
    store.resetFormData(company);
  };

  const handleEditToggle = () => {
    if (store.state.isEditing) {
      handleCancel();
    } else {
      store.setIsEditing(true);
    }
  };

  const handleFetchCompanyMembers = async (
    companyId: string
  ): Promise<CompanyMember[]> => {
    try {
      const members = await getCompanyMembers(companyId);
      store.setMembers(members);

      return members;
    } catch (error) {
      console.error("❌ Error fetching company members:", error);
      store.setMembers([]);
      return [];
    }
  };

  return {
    setUp,
    fetchCompany,
    updateCompany,
    handleLogoUpload,
    handleSave,
    handleCancel,
    handleEditToggle,
    handleFetchCompanyMembers,
  };
};
