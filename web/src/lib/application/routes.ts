export const extractDashboardRoutes = (obj: any): string[] => {
  const routes: string[] = [];

  for (const value of Object.values(obj)) {
    if (typeof value === "string") {
      routes.push(value);
    } else if (typeof value === "function") {
      // Extract route from function (template literal)
      const routeStr = value.toString();
      const match = routeStr.match(/`([^`]+)`/);
      if (match) {
        // Replace template literals with parameter placeholders
        const pattern = match[1]?.replace(/\${[^}]+}/g, ":param") || "";
        routes.push(pattern);
      }
    } else if (typeof value === "object" && value !== null) {
      routes.push(...extractDashboardRoutes(value));
    }
  }

  return routes;
};

const routes = {
  features: `/`,
  myProfile: (userId: string) => `/my-profile/${userId}`,
  paymentStatus: (sessionId: string) => `/payment-status/${sessionId}`,
  bookDiscoveryCall: `/book-discovery-call`,
  imprint: `/imprint`,
  tryDemo: `/demo`,
  tryDemoInterviews: `/demo/interviews`,
  tryDemoInterview: (interviewId: string) => `/demo/interviews/${interviewId}`,
  pricing: `/pricing`,
  product: `/product`,
  privacyPolicy: `/privacy-policy`,
  termsAndConditions: `/terms-and-conditions`,
  logout: `/logout`,
  unauthorized: `/unauthorized`,
  notfound: `/notfound`,
  external: {
    trustpilot: `https://www.trustpilot.com/review/hirivo.com`,
    facebook: `https://www.facebook.com/hirivo`,
    instagram: `https://www.instagram.com/hirivo`,
    youtube: `https://www.youtube.com/@hirivo`,
    linkedin: `https://www.linkedin.com/company/hirivo`,
    contact: `https://hirivo.com/contact`,
  },
  jobs: {
    root: `/jobs`,
    companyJobs: (companySlug: string) => `/jobs/${companySlug}`,
    job: (companySlug: string, jobSlug: string) =>
      `/jobs/${companySlug}/${jobSlug}`,
    apply: (companySlug: string, jobSlug: string) =>
      `/jobs/${companySlug}/${jobSlug}/apply`,
    notRelevant: (
      companySlug: string,
      jobSlug: string,
      jobApplicationId: string,
    ) => `/jobs/${companySlug}/${jobSlug}/${jobApplicationId}/not-relevant`,
    interview: (
      companySlug: string,
      jobSlug: string,
      jobApplicationId: string,
    ) => `/jobs/${companySlug}/${jobSlug}/${jobApplicationId}/interview`,
  },
  auth: {
    login: `/login`,
    register: `/register`,
  },
  landingPages: {
    aiAndRecruiting: `/ai-and-recruiting`,
    aiRecruiter: `/ai-recruiter`,
    aiRecruitment: `/ai-recruitment`,
    artificialIntelligenceAndRecruiting: `/artificial-intelligence-and-recruiting`,
    recruiterAi: `/recruiter-ai`,
  },
  dashboard: {
    root: "/dashboard",
    overview: `/dashboard/overview`,
    jobs: {
      root: `/dashboard/jobs`,
      create: `/dashboard/jobs/create`,
      job: (jobId: string) => `/dashboard/jobs/${jobId}`,
      edit: (jobId: string) => `/dashboard/jobs/${jobId}/edit`,
      jobApplications: (jobSlug: string) =>
        `/dashboard/jobs/${jobSlug}/job-applications`,
      jobApplicationById: (jobSlug: string, jobApplicationId: string) =>
        `/dashboard/jobs/${jobSlug}/job-applications/${jobApplicationId}`,
    },
    interviews: `/dashboard/interviews`,
    interviewById: (interviewId: string) =>
      `/dashboard/interviews/${interviewId}`,
    candidates: {
      root: `/dashboard/candidates`,
      candidateById: (candidateId: string) =>
        `/dashboard/candidates/${candidateId}`,
    },
    billing: {
      root: `/dashboard/billing`,
      paymentSuccess: (sessionId: string) =>
        `/dashboard/billing?paymentStatus=success&sessionId=${sessionId}`,
      paymentCancel: (sessionId: string) =>
        `/dashboard/billing?paymentStatus=cancel&sessionId=${sessionId}`,
    },
    integrations: `/dashboard/integrations`,
    profile: `/dashboard/profile`,
    company: `/dashboard/company`,
    admin: {
      root: `/dashboard/admin`,
      users: {
        root: `/dashboard/admin/users`,
        userById: (userId: string) => `/dashboard/admin/users/${userId}`,
      },
      companies: {
        root: `/dashboard/admin/companies`,
        companyById: (companyId: string) =>
          `/dashboard/admin/companies/${companyId}`,
      },
      jobs: {
        root: `/dashboard/admin/jobs`,
        jobById: (jobId: string) => `/dashboard/admin/jobs/${jobId}`,
      },
      interviews: {
        root: `/dashboard/admin/interviews`,
        interviewById: (interviewId: string) =>
          `/dashboard/admin/interviews/${interviewId}`,
      },
      candidates: {
        root: `/dashboard/admin/candidates`,
        candidateById: (candidateId: string) =>
          `/dashboard/admin/candidates/${candidateId}`,
      },
      statistics: {
        root: `/dashboard/admin/statistics`,
      },
    },
  },
};

export default routes;
