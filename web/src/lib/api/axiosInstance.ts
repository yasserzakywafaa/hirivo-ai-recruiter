import END_POINTS, { apiUrl } from "../application/shared/endpoints";
import {
  getSessionStorageAuthItems,
  removeSessionStorageAuthItems,
} from "@/src/lib/utils/sessionStorage";

import axios from "axios";
import routes from "@/src/lib/application/routes";

// Global variable to store auth state (will be set by application context)
let globalAuthState: { isAuthenticated: boolean; user: any } | null = null;

// Function to update global auth state (called by application context)
export const updateGlobalAuthState = (authState: {
  isAuthenticated: boolean;
  user: any;
}) => {
  globalAuthState = authState;
};

const PROTECTED_ENDPOINTS = [
  END_POINTS.JOB.GET_ALL_JOBS,
  END_POINTS.JOB.CREATE_JOB,
  END_POINTS.JOB.UPDATE_JOB(":jobId"),
  END_POINTS.JOB.DELETE_JOB(":jobId"),
  END_POINTS.INTERVIEW.RESULTS.GET_ALL_INTERVIEWS,
  END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_BY_ID(":interviewId"),
  END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_WITH_DETAILS_BY_ID(":interviewId"),
  END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_TRANSCRIPT(":transcriptId"),
  END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_EVALUATION(":evaluationId"),
];

const isProtectedEndpoint = (url: string | undefined) => {
  if (!url) return false;
  return PROTECTED_ENDPOINTS.some((protectedUrl) =>
    url.includes(protectedUrl as string)
  );
};

// Create axios instance
const axiosInstance = axios.create({
  baseURL: apiUrl,
  withCredentials: true, // Important for cookies
  timeout: 10000,
});

// Add request interceptor to check authentication
axiosInstance.interceptors.request.use(
  (config) => {
    // Use global auth state if available, otherwise fall back to session storage
    const authState = globalAuthState || getSessionStorageAuthItems();
    const { isAuthenticated, user } = authState;

    if (isProtectedEndpoint(config.url)) {
      console.log("🔍 axios interceptor: checking protected endpoint", {
        url: config.url,
        isAuthenticated,
        hasUser: !!user,
        hostname: window.location.hostname,
        usingGlobalState: !!globalAuthState,
      });

      if (!isAuthenticated || !user) {
        console.log(
          "🔍 axios interceptor: auth check failed, redirecting to login",
          {
            url: config.url,
            isAuthenticated,
            hasUser: !!user,
            hostname: window.location.hostname,
          }
        );
        window.location.href = routes.auth.login;
        return Promise.reject("Not authenticated");
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Update response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if we're on app subdomain
    const isAppSubdomain =
      window.location.hostname.includes("-app") ||
      window.location.hostname.startsWith("app.");

    // Don't redirect for auth endpoints
    const isAuthEndpoint =
      originalRequest.url?.includes(END_POINTS.AUTH.LOGIN) ||
      originalRequest.url?.includes(END_POINTS.AUTH.REGISTER);

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If it's an auth endpoint, just reject the promise
      if (isAuthEndpoint) {
        return Promise.reject(error);
      }

      // If we're on app subdomain, let the server handle auth
      if (isAppSubdomain) {
        console.log(
          "🔍 axios response interceptor: on app subdomain, letting server handle 401",
          {
            url: originalRequest.url,
            hostname: window.location.hostname,
          }
        );
        return Promise.reject(error);
      }

      try {
        // Attempt to refresh token
        await axiosInstance.post(END_POINTS.AUTH.REFRESH_TOKEN);
        // Retry original request
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear session and redirect
        removeSessionStorageAuthItems();
        window.location.href = routes.auth.login;
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// Keep the instance default (10s) unless a request sets its own timeout
axiosInstance.interceptors.request.use(
  (config) => {
    if (config.timeout == null) {
      config.timeout = 10000;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
