import axios from "axios";

export interface AxiosErrorTranslations {
  blockedUser: string;
  invalidEmailOrPassword: string;
}

export const getAxiosError = (
  error: unknown,
  translations?: AxiosErrorTranslations
) => {
  if (axios.isAxiosError(error) && error.response) {
    console.log("🍪 Axios error:", error.response.data);

    // For blocked user errors, return the error message directly
    if (error.response.status === 403) {
      return new Error(
        translations?.blockedUser ||
          "Your account has been blocked. Please contact support for assistance."
      );
    }

    // For auth errors, return the error message directly
    if (error.response.status === 401) {
      return new Error(
        translations?.invalidEmailOrPassword || "Invalid email or password"
      );
    }

    return error.response.data.message || error;
  }

  return error;
};
