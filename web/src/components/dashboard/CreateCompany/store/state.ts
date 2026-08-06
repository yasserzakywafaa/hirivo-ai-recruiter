export interface CreateCompanyInitialState {
  isFetching: boolean;
  isVisible: boolean;
  mainColor: string;
  name: string;
  slug: string;
  logo: string;
  logoPreview: string | null;
  selectedLogoFile: File | null;
  description: string;
  website: string;
  errors: {
    name?: string;
    slug?: string;
  };
}

export const getCreateCompanyInitialState = (): CreateCompanyInitialState => ({
  isFetching: false,
  isVisible: false,
  name: "",
  slug: "",
  logo: "",
  logoPreview: null,
  selectedLogoFile: null,
  mainColor: "#000000",
  description: "",
  website: "",
  errors: {},
});
