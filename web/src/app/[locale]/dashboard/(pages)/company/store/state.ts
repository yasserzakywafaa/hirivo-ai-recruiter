import {
  Company,
  CompanyMember,
  UpdateCompanyData,
} from "@/src/lib/types/company";

export interface DashboardCompanyInitialState {
  isFetching: boolean;
  company: Company | null;
  isEditing: boolean;
  formData: UpdateCompanyData;
  updateLoading: boolean;
  uploadingLogo: boolean;
  logoPreview: string | null;
  selectedLogoFile: File | null;
  members: CompanyMember[];
}

export const getDashboardCompanyInitialState =
  (): DashboardCompanyInitialState => ({
    isFetching: false,
    company: null,
    isEditing: false,
    formData: {
      name: "",
      slug: "",
      description: "",
      website: "",
      mainColor: "#000000",
      logo: undefined,
    },
    updateLoading: false,
    uploadingLogo: false,
    logoPreview: null,
    selectedLogoFile: null,
    members: [],
  });
