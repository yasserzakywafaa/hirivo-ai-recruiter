const END_POINTS = {
  TESTING: {
    ROUTE_ONE: "/api/v1/test-route-one",
    ROUTE_TWO: "/api/v1/test-route-two",
    HELLO: "/api/v1/hello",
  },
  INTERVIEW: {
    TAVUS_API: {
      API_BASE_URL: "https://tavusapi.com/v2/",
      GET_ALL_REPLICAS: "https://tavusapi.com/v2/replicas",
      GET_ALL_PERSONAS: "https://tavusapi.com/v2/personas",
      CREATE_CONVERSATION: "https://tavusapi.com/v2/conversations",
      END_CONVERSATION: (conversationId: string) =>
        `https://tavusapi.com/v2/conversations/${conversationId}/end`,
      GET_PERSONA_BY_ID: (personaId: string) =>
        `https://tavusapi.com/v2/personas/${personaId}`,
      GET_REPLICA_BY_ID: (replicaId: string) =>
        `https://tavusapi.com/v2/replicas/${replicaId}`,
      GET_CONVERSATION_BY_ID: (conversationId: string) =>
        `https://tavusapi.com/v2/conversations/${conversationId}?verbose=true`,
      GET_ALL_CONVERSATIONS: "https://tavusapi.com/v2/conversations",
    },
    SESSION: {
      START: "/api/v1/interview/session/start",
      UPDATE: (interviewId: string) =>
        `/api/v1/interview/session/update/${interviewId}`,
    },
    CANDIDATE: {
      PARSE_INFO: "/api/v1/interview/candidate/parse-info",
      EVALUATE: "/api/v1/interview/candidate/evaluate",
    },
    VIDEO_INTERVIEW: {
      START: "/api/v1/interview/video-interview/start",
      END: "/api/v1/interview/video-interview/end",
      GET_CONVERSATION_STATUS: (conversationId: string) =>
        `/api/v1/interview/video-interview/status/${conversationId}`,
      UPLOAD_SCREENSHOT: (interviewId: string) =>
        `/api/v1/interviews/${interviewId}/screenshots`,
    },
    RESULTS: {
      // GET_ALL_CONVERSATIONS: "/api/v1/interview/conversations",
      GET_ALL_INTERVIEWS: "/api/v1/interviews",
      GET_ALL_PUBLIC_INTERVIEWS: "/api/v1/interviews/public",
      GET_INTERVIEWS_BY_COMPANY_ID: (companyId: string) =>
        `/api/v1/interviews/company/${companyId}`,
      GET_INTERVIEW_WITH_DETAILS_BY_ID: (interviewId: string) =>
        `/api/v1/interviews/${interviewId}`,
      GET_INTERVIEW_BY_ID: (interviewId: string) =>
        `/api/v1/interviews/${interviewId}`,
      GET_CONVERSATION_TRANSCRIPT: (transcriptId: string) =>
        `/api/v1/interviews/transcript/${transcriptId}`,
      GET_CONVERSATION_EVALUATION: (evaluationId: string) =>
        `/api/v1/interviews/evaluation/${evaluationId}`,
      GET_CALL_DURATION: (interviewId: string) =>
        `/api/v1/interviews/${interviewId}/call-duration`,
      PROCESS_BILLING: (interviewId: string) =>
        `/api/v1/interviews/${interviewId}/process-billing`,
    },
  },
  OPENAI: {
    CREATE: {
      DATA: "/api/v1/openai/create/data",
    },
  },
  JOBS: {
    GET_ALL_JOBS: "/api/v1/jobs",
    GET_JOBS_BY_COMPANY_ID: (companyId: string) =>
      `/api/v1/jobs/company/id/${companyId}`,
    GET_JOBS_BY_COMPANY_SLUG: (companySlug: string) =>
      `/api/v1/jobs/company/slug/${companySlug}`,
    CREATE_JOB: "/api/v1/jobs/create",
    APPLY_FOR_JOB: (jobId: string) => `/api/v1/jobs/apply/${jobId}`,
    GET_ALL_DATA_FOR_INTERVIEW: (jobApplicationId: string) =>
      `/api/v1/jobs/${jobApplicationId}/interview-data`,
    START_INTERVIEW_FOR_JOB_APPLICATION: (jobApplicationId: string) =>
      `/api/v1/jobs/${jobApplicationId}/interview/start`,
    GET_JOB_BY_ID: (jobId: string) => `/api/v1/jobs/${jobId}`,
    GET_JOB_BY_SLUG: (jobSlug: string) => `/api/v1/jobs/slug/${jobSlug}`,
    UPDATE_JOB: (jobId: string) => `/api/v1/jobs/edit/${jobId}`,
    DELETE_JOB: (jobId: string) => `/api/v1/jobs/delete/${jobId}`,
    UPDATE_JOB_STATUS: (jobId: string) => `/api/v1/jobs/${jobId}/change-status`,
    JOB_APPLICATIONS: {
      GET_ALL_JOB_APPLICATIONS_BY_JOB_ID: (jobId: string) =>
        `/api/v1/jobs/applications/job/${jobId}`,
      GET_JOB_APPLICATION_BY_ID: (jobApplicationId: string) =>
        `/api/v1/jobs/applications/${jobApplicationId}`,
      DELETE_JOB_APPLICATION: (jobApplicationId: string) =>
        `/api/v1/jobs/applications/delete/${jobApplicationId}`,
      UPDATE_JOB_APPLICATION_STATUS: (jobApplicationId: string) =>
        `/api/v1/jobs/applications/${jobApplicationId}/change-status`,
      GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID: (candidateId: string) =>
        `/api/v1/jobs/applications/candidate/${candidateId}`,
    },
  },
  CANDIDATE: {
    GET_ALL_CANDIDATES: "/api/v1/candidates",
    GET_CANDIDATES_BY_JOB_ID: (jobId: string) =>
      `/api/v1/candidates/job/${jobId}`,
    GET_CANDIDATES_BY_COMPANY_ID: (companyId: string) =>
      `/api/v1/candidates/company/${companyId}`,
    GET_CANDIDATES_BY_COMPANY_ID_WITH_JOB_DETAILS: (companyId: string) =>
      `/api/v1/candidates/company/${companyId}/with-job-details`,
    GET_CANDIDATE_BY_ID: (candidateId: string) =>
      `/api/v1/candidates/${candidateId}`,
    DELETE_CANDIDATE: (candidateId: string) =>
      `/api/v1/candidates/delete/${candidateId}`,
    DOWNLOAD_RESUME: (candidateId: string) =>
      `/api/v1/candidates/${candidateId}/download-resume`,
  },
  SCHEDULE: {
    TEST_SCHEDULE: "api/v1/test-schedule",
    GET_ALL_SCHEDULED_DATA: "/api/v1/scheduled-data",
    SCHEDULE_DATA: "/api/v1/schedule-data",
  },
  CONTACT: {
    BOOK_DISCOVERY_CALL: "/api/v1/book-discover-call",
  },
  AUTH: {
    GOOGLE: `/api/v1/auth/google-auth`,
    USER_INFO: `/api/v1/auth/user-info`,
    CHECK_USER_EXISTS: `/api/v1/auth/check-user-exists`,
    UPDATE_USER: (userId: string) => `/api/v1/auth/users/${userId}`,
    CHANGE_PASSWORD: (userId: string) =>
      `/api/v1/auth/users/${userId}/change-password`,
    REGISTER: `/api/v1/auth/register`,
    LOGIN: `/api/v1/auth/login`,
    REFRESH_TOKEN: `/api/v1/auth/refresh-token`,
    VERIFY_TOKEN: `/api/v1/auth/verify-token`,
    LOGOUT: `/api/v1/auth/logout`,
  },
  COMPANIES: {
    CREATE: `/api/v1/companies/create`,
    GET_BY_ID: (companyId: string) => `/api/v1/companies/${companyId}`,
    GET_BY_SLUG: (companySlug: string) =>
      `/api/v1/companies/slug/${companySlug}`,
    UPDATE: (companyId: string) => `/api/v1/companies/update/${companyId}`,
    DELETE: (companyId: string) => `/api/v1/companies/delete/${companyId}`,
    GET_MEMBERS: (companyId: string) =>
      `/api/v1/companies/${companyId}/members`,
    GET_ADMIN_USER_BY_COMPANY_ID: (companyId: string) =>
      `/api/v1/companies/admin-user/${companyId}`,
  },
  PAYMENTS: {
    CONFIG: `/api/v1/payments/config`,
    WEBHOOK: `/api/v1/payments/webhook`,
    GET_PRICES_LIST: `/api/v1/payments/prices-list`,
    GET_PRODUCTS_LIST_WITH_PRICES: `/api/v1/payments/products-list-with-prices`,
    CREATE_CHECKOUT_SESSION: `/api/v1/payments/create-checkout-session`,
    CREATE_TOPUP_INVOICE: `/api/v1/payments/create-topup-invoice`,
    GET_CHECKOUT_SESSION_DATA: `/api/v1/payments/checkout-session-data`,
    GET_SUBSCRIPTION_DETAILS: `/api/v1/auth/get-subscription-details`,
    CANCEL_SUBSCRIPTION: `/api/v1/payments/cancel-subscription`,
    STRIPE: {
      GET_PAYMENT_METHODS: (stripeCustomerId: string) =>
        `/api/v1/payments/stripe/payment-methods/${stripeCustomerId}`,
      GET_CUSTOMER_BILLING_HISTORY: (stripeCustomerId: string) =>
        `/api/v1/payments/stripe/customer-billing-history/${stripeCustomerId}`,
      GET_DETAILED_SUBSCRIPTION: (stripeCustomerId: string) =>
        `/api/v1/payments/stripe/detailed-subscription/${stripeCustomerId}`,
      CUSTOMER_PORTAL: {
        CREATE_CUSTOMER_PORTAL_SESSION: `/api/v1/payments/stripe/customer-portal`,
      },
    },
  },
  INTEGRATIONS: {
    PLATFORM: {
      TEST_CONNECTION: `/api/v1/integrations/PLATFORM/test-connection`,
      PUBLISH: `/api/v1/integrations/PLATFORM/publish`,
    },
  },
  GOOGLE: {
    INITIATE: `/api/v1/google/auth/initiate`,
    CALLBACK: `/api/v1/google/callback`,
    DISCONNECT: `/api/v1/google/disconnect`,
    SEND_INTERVIEW_LINK_EMAIL: `/api/v1/google/send-interview-link-email`,
  },
  MICROSOFT: {
    INITIATE: `/api/v1/microsoft/auth/initiate`,
    CALLBACK: `/api/v1/microsoft/callback`,
    DISCONNECT: `/api/v1/microsoft/disconnect`,
  },
  WEBHOOKS: {
    N8N: {
      NEW_DATA_ADDED: "",
    },
    TAVUS: "/api/v1/tavus/webhook",
  },
  PUBLIC_API: {
    GET_ONE_DATA: (dataId: string) => `/api/v1/public/get-data/${dataId}`,
    GET_ALL_DATA: "/api/v1/public/get-all-data",
    CREATE_DATA: "/api/v1/public/create-data",
    DELETE_DATA: (dataId: string) => `/api/v1/public/delete-data/${dataId}`,
    GENERATE_API_KEY: `/api/v1/public/generate-api-key`,
    DELETE_API_KEY: `/api/v1/public/delete-api-key`,
    INTEGRATIONS: {
      PLATFORM: {
        UPDATE_SETTINGS:
          "/api/v1/public/integrations/[PLATFORM]/update-settings",
        PUBLISH: "/api/v1/public/integrations/[PLATFORM]/publish",
      },
    },
  },
  ADMIN: {
    USERS: {
      GET_ALL_USERS: `/api/v1/admin/users`,
      GET_USER_BY_ID: (userId: string) => `/api/v1/admin/users/${userId}`,
      BLOCK_USER: (userId: string) =>
        `/api/v1/admin/users/block-user/${userId}`,
      UNBLOCK_USER: (userId: string) =>
        `/api/v1/admin/users/unblock-user/${userId}`,
      DELETE_USER: (userId: string) => `/api/v1/admin/users/delete/${userId}`,
    },
    COMPANIES: {
      GET_ALL_COMPANIES: `/api/v1/admin/companies`,
      GET_COMPANY_BY_ID: (companyId: string) =>
        `/api/v1/admin/companies/${companyId}`,
      DELETE_COMPANY: (companyId: string) =>
        `/api/v1/admin/companies/delete/${companyId}`,
    },
    JOBS: {
      GET_ALL_JOBS: `/api/v1/admin/jobs`,
      GET_JOB_BY_ID: (jobId: string) => `/api/v1/admin/jobs/${jobId}`,
      DELETE_JOB: (jobId: string) => `/api/v1/admin/jobs/delete/${jobId}`,
    },
    INTERVIEWS: {
      GET_ALL_INTERVIEWS: `/api/v1/admin/interviews`,
      GET_INTERVIEW_BY_ID: (interviewId: string) =>
        `/api/v1/admin/interviews/${interviewId}`,
      DELETE_INTERVIEW: (interviewId: string) =>
        `/api/v1/admin/interviews/delete/${interviewId}`,
    },
  },
};

export default END_POINTS;
