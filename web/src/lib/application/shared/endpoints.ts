import APP_CONSTANTS from "./app_constants";

const getApiUrl = (): string | undefined => {
  const {
    IS_LOCAL,
    IS_DEV,
    IS_PROD,
    DEV_SERVER_PORT,
    DEV_API_URL,
    PROD_API_URL,
  } = APP_CONSTANTS;

  if (!IS_LOCAL && IS_DEV && !IS_PROD) return DEV_API_URL; // DEV env
  if (!IS_LOCAL && !IS_DEV && IS_PROD) return PROD_API_URL; // PROD env

  return `http://localhost:${DEV_SERVER_PORT}`; // LOCAL env
};

export const apiUrl = getApiUrl();

const END_POINTS = {
  TESTING: {
    ROUTE_ONE: `${apiUrl}/api/v1/test-route-one`,
    ROUTE_TWO: `${apiUrl}/api/v1/test-route-two`,
  },
  INTERVIEW: {
    SESSION: {
      START: `${apiUrl}/api/v1/interview/session/start`,
      UPDATE: (interviewId: string) =>
        `${apiUrl}/api/v1/interview/session/update/${interviewId}`,
    },
    CANDIDATE: {
      PARSE_INFO: `${apiUrl}/api/v1/interview/candidate/parse-info`,
      EVALUATE: `${apiUrl}/api/v1/interview/candidate/evaluate`,
    },
    VIDEO_INTERVIEW: {
      START: `${apiUrl}/api/v1/interview/video-interview/start`,
      END: `${apiUrl}/api/v1/interview/video-interview/end`,
      GET_CONVERSATION_STATUS: (conversationId: string) =>
        `${apiUrl}/api/v1/interview/video-interview/status/${conversationId}`,
      UPLOAD_SCREENSHOT: (interviewId: string) =>
        `${apiUrl}/api/v1/interviews/${interviewId}/screenshots`,
    },
    RESULTS: {
      GET_ALL_INTERVIEWS: `${apiUrl}/api/v1/interviews`,
      GET_ALL_PUBLIC_INTERVIEWS: `${apiUrl}/api/v1/interviews/public`,
      GET_INTERVIEWS_BY_COMPANY_ID: (companyId: string) =>
        `${apiUrl}/api/v1/interviews/company/${companyId}`,
      GET_INTERVIEW_BY_ID: (interviewId: string) =>
        `${apiUrl}/api/v1/interviews/${interviewId}`,
      GET_INTERVIEW_WITH_DETAILS_BY_ID: (interviewId: string) =>
        `${apiUrl}/api/v1/interviews/${interviewId}/details`,
      GET_CONVERSATION_TRANSCRIPT: (transcriptId: string) =>
        `${apiUrl}/api/v1/interviews/transcript/${transcriptId}`,
      GET_CONVERSATION_EVALUATION: (evaluationId: string) =>
        `${apiUrl}/api/v1/interviews/evaluation/${evaluationId}`,
    },
  },
  JOB: {
    GET_ALL_JOBS: `${apiUrl}/api/v1/jobs`,
    GET_JOBS_BY_COMPANY_ID: (companyId: string) =>
      `${apiUrl}/api/v1/jobs/company/id/${companyId}`,
    GET_JOBS_BY_COMPANY_SLUG: (companySlug: string) =>
      `${apiUrl}/api/v1/jobs/company/slug/${companySlug}`,
    CREATE_JOB: `${apiUrl}/api/v1/jobs/create`,
    APPLY_FOR_JOB: (jobId: string) => `${apiUrl}/api/v1/jobs/apply/${jobId}`,
    GET_ALL_DATA_FOR_INTERVIEW: (jobApplicationId: string) =>
      `${apiUrl}/api/v1/jobs/${jobApplicationId}/interview-data`,
    START_INTERVIEW_FOR_JOB_APPLICATION: (jobApplicationId: string) =>
      `${apiUrl}/api/v1/jobs/${jobApplicationId}/interview/start`,
    GET_JOB_BY_ID: (jobId: string) => `${apiUrl}/api/v1/jobs/${jobId}`,
    GET_JOB_BY_SLUG: (jobSlug: string) =>
      `${apiUrl}/api/v1/jobs/slug/${jobSlug}`,
    UPDATE_JOB: (jobId: string) => `${apiUrl}/api/v1/jobs/edit/${jobId}`,
    DELETE_JOB: (jobId: string) => `${apiUrl}/api/v1/jobs/delete/${jobId}`,
    UPDATE_JOB_STATUS: (jobId: string) =>
      `${apiUrl}/api/v1/jobs/${jobId}/change-status`,
    JOB_APPLICATIONS: {
      GET_ALL_JOB_APPLICATIONS_BY_JOB_ID: (jobId: string) =>
        `${apiUrl}/api/v1/jobs/applications/job/${jobId}`,
      GET_JOB_APPLICATION_BY_ID: (jobApplicationId: string) =>
        `${apiUrl}/api/v1/jobs/applications/${jobApplicationId}`,
      DELETE_JOB_APPLICATION: (jobApplicationId: string) =>
        `${apiUrl}/api/v1/jobs/applications/delete/${jobApplicationId}`,
      UPDATE_JOB_APPLICATION_STATUS: (jobApplicationId: string) =>
        `${apiUrl}/api/v1/jobs/applications/${jobApplicationId}/change-status`,
      GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID: (candidateId: string) =>
        `${apiUrl}/api/v1/jobs/applications/candidate/${candidateId}`,
    },
  },
  CANDIDATE: {
    GET_ALL_CANDIDATES: `${apiUrl}/api/v1/candidates`,
    GET_CANDIDATES_BY_JOB_ID: (jobId: string) =>
      `${apiUrl}/api/v1/candidates/job/${jobId}`,
    GET_CANDIDATES_BY_COMPANY_ID: (companyId: string) =>
      `${apiUrl}/api/v1/candidates/company/${companyId}`,
    GET_CANDIDATES_BY_COMPANY_ID_WITH_JOB_DETAILS: (companyId: string) =>
      `${apiUrl}/api/v1/candidates/company/${companyId}/with-job-details`,
    GET_CANDIDATE_BY_ID: (candidateId: string) =>
      `${apiUrl}/api/v1/candidates/${candidateId}`,
    DELETE_CANDIDATE: (candidateId: string) =>
      `${apiUrl}/api/v1/candidates/delete/${candidateId}`,
    DOWNLOAD_RESUME: (candidateId: string) =>
      `${apiUrl}/api/v1/candidates/${candidateId}/download-resume`,
  },
  CONTACT: {
    BOOK_DISCOVERY_CALL: `${apiUrl}/api/v1/book-discover-call`,
  },
  AUTH: {
    GOOGLE: `${apiUrl}/api/v1/auth/google-auth`,
    USER_INFO: `${apiUrl}/api/v1/auth/user-info`,
    CHECK_USER_EXISTS: (email: string) =>
      `${apiUrl}/api/v1/auth/check-user-exists?email=${email}`,
    UPDATE_USER: (userId: string) => `${apiUrl}/api/v1/auth/users/${userId}`,
    CHANGE_PASSWORD: (userId: string) =>
      `${apiUrl}/api/v1/auth/users/${userId}/change-password`,
    REGISTER: `${apiUrl}/api/v1/auth/register`,
    LOGIN: `${apiUrl}/api/v1/auth/login`,
    REFRESH_TOKEN: `${apiUrl}/api/v1/auth/refresh-token`,
    VERIFY_TOKEN: `${apiUrl}/api/v1/auth/verify-token`,
    LOGOUT: `${apiUrl}/api/v1/auth/logout`,
  },
  COMPANIES: {
    CREATE: `${apiUrl}/api/v1/companies/create`,
    GET_BY_ID: (companyId: string) => `${apiUrl}/api/v1/companies/${companyId}`,
    GET_BY_SLUG: (companySlug: string) =>
      `${apiUrl}/api/v1/companies/slug/${companySlug}`,
    UPDATE: (companyId: string) =>
      `${apiUrl}/api/v1/companies/update/${companyId}`,
    DELETE: (companyId: string) =>
      `${apiUrl}/api/v1/companies/delete/${companyId}`,
    GET_MEMBERS: (companyId: string) =>
      `${apiUrl}/api/v1/companies/${companyId}/members`,
    GET_ADMIN_USER_BY_COMPANY_ID: (companyId: string) =>
      `${apiUrl}/api/v1/companies/admin-user/${companyId}`,
  },
  PAYMENTS: {
    CONFIG: `${apiUrl}/api/v1/payments/config`,
    WEBHOOK: `${apiUrl}/api/v1/payments/webhook`,
    GET_PRICES_LIST: `${apiUrl}/api/v1/payments/prices-list`,
    GET_PRODUCTS_LIST_WITH_PRICES: `${apiUrl}/api/v1/payments/products-list-with-prices`,
    CREATE_CHECKOUT_SESSION: `${apiUrl}/api/v1/payments/create-checkout-session`,
    CREATE_TOPUP_INVOICE: `${apiUrl}/api/v1/payments/create-topup-invoice`,
    GET_CHECKOUT_SESSION_DATA: `${apiUrl}/api/v1/payments/checkout-session-data`,
    GET_SUBSCRIPTION_DETAILS: `${apiUrl}/api/v1/auth/get-subscription-details`,
    CANCEL_SUBSCRIPTION: `${apiUrl}/api/v1/payments/cancel-subscription`,
    STRIPE: {
      GET_PAYMENT_METHODS: (stripeCustomerId: string) =>
        `${apiUrl}/api/v1/payments/stripe/payment-methods/${stripeCustomerId}`,
      GET_CUSTOMER_BILLING_HISTORY: (stripeCustomerId: string) =>
        `${apiUrl}/api/v1/payments/stripe/customer-billing-history/${stripeCustomerId}`,
      GET_DETAILED_SUBSCRIPTION: (stripeCustomerId: string) =>
        `${apiUrl}/api/v1/payments/stripe/detailed-subscription/${stripeCustomerId}`,
      CUSTOMER_PORTAL: {
        CREATE_CUSTOMER_PORTAL_SESSION: `${apiUrl}/api/v1/payments/stripe/customer-portal`,
      },
    },
  },
  GOOGLE: {
    INITIATE: `${apiUrl}/api/v1/google/auth/initiate`,
    CALLBACK: `${apiUrl}/api/v1/google/callback`,
    DISCONNECT: `${apiUrl}/api/v1/google/disconnect`,
    SEND_INTERVIEW_LINK_EMAIL: `${apiUrl}/api/v1/google/send-interview-link-email`,
  },
  MICROSOFT: {
    INITIATE: `${apiUrl}/api/v1/microsoft/auth/initiate`,
    CALLBACK: `${apiUrl}/api/v1/microsoft/callback`,
    DISCONNECT: `${apiUrl}/api/v1/microsoft/disconnect`,
  },
  ADMIN: {
    USERS: {
      GET_ALL_USERS: `${apiUrl}/api/v1/admin/users`,
      GET_USER_BY_ID: (userId: string) =>
        `${apiUrl}/api/v1/admin/users/${userId}`,
      BLOCK_USER: (userId: string) =>
        `${apiUrl}/api/v1/admin/users/block-user/${userId}`,
      UNBLOCK_USER: (userId: string) =>
        `${apiUrl}/api/v1/admin/users/unblock-user/${userId}`,
      DELETE_USER: (userId: string) =>
        `${apiUrl}/api/v1/admin/users/delete/${userId}`,
    },
    COMPANIES: {
      GET_ALL_COMPANIES: `${apiUrl}/api/v1/admin/companies`,
      GET_COMPANY_BY_ID: (companyId: string) =>
        `${apiUrl}/api/v1/admin/companies/${companyId}`,
      DELETE_COMPANY: (companyId: string) =>
        `${apiUrl}/api/v1/admin/companies/delete/${companyId}`,
    },
    JOBS: {
      GET_ALL_JOBS: `${apiUrl}/api/v1/admin/jobs`,
      GET_JOB_BY_ID: (jobId: string) => `${apiUrl}/api/v1/admin/jobs/${jobId}`,
      DELETE_JOB: (jobId: string) =>
        `${apiUrl}/api/v1/admin/jobs/delete/${jobId}`,
    },
    INTERVIEWS: {
      GET_ALL_INTERVIEWS: `${apiUrl}/api/v1/admin/interviews`,
      GET_INTERVIEW_BY_ID: (interviewId: string) =>
        `${apiUrl}/api/v1/admin/interviews/${interviewId}`,
      DELETE_INTERVIEW: (interviewId: string) =>
        `${apiUrl}/api/v1/admin/interviews/delete/${interviewId}`,
    },
  },
};

export default END_POINTS;
