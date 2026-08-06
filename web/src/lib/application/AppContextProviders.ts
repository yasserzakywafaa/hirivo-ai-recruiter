"use client";

import APP_CONSTANTS from "./shared/app_constants";
import { AppWithGoogleAuthContextProvider } from "@/src/components/shared/SocialLogins/GoogleAuth/store/Provider";
import { AppWithMicrosoftAuthContextProvider } from "@/src/components/shared/SocialLogins/MicrosoftAuth/store/Provider";
import { ApplicationContextProvider } from "./store/Provider";
import { BookDiscoveryCallContextProvider } from "@/src/app/[locale]/(pages)/book-discovery-call/store/Provider";
import { DashboardAdminInterviewsContextProvider } from "@/src/app/[locale]/dashboard/(pages)/admin/interviews/store/Provider";
import { DashboardAdminJobsContextProvider } from "@/src/app/[locale]/dashboard/(pages)/admin/jobs/store/Provider";
import { DashboardAdminUsersContextProvider } from "@/src/app/[locale]/dashboard/(pages)/admin/users/store/Provider";
import { DashboardBillingContextProvider } from "@/src/app/[locale]/dashboard/(pages)/billing/store/Provider";
import { DashboardCandidatesContextProvider } from "@/src/app/[locale]/dashboard/(pages)/candidates/store/Provider";
import { DashboardCompanyContextProvider } from "@/src/app/[locale]/dashboard/(pages)/company/store/Provider";
import { DashboardCreateCompanyContextProvider } from "@/src/components/dashboard/CreateCompany/store/Provider";
import { DashboardEmailIntegrationContextProvider } from "@/src/components/dashboard/EmailIntegration/store/Provider";
import { DashboardInterviewContextProvider } from "@/src/app/[locale]/dashboard/(pages)/interviews/[interviewId]/store/Provider";
import { DashboardInterviewsContextProvider } from "@/src/app/[locale]/dashboard/(pages)/interviews/store/Provider";
import { DashboardJobApplicationsContextProvider } from "@/src/app/[locale]/dashboard/(pages)/jobs/[jobSlug]/job-applications/store/Provider";
import { DashboardJobsContextProvider } from "@/src/app/[locale]/dashboard/(pages)/jobs/store/Provider";
import { DashboardMenuContextProvider } from "@/src/components/dashboard/menu/store/Provider";
import { DashboardProfileContextProvider } from "@/src/app/[locale]/dashboard/(pages)/profile/store/Provider";
import { DemoContextProvider } from "@/src/app/[locale]/(pages)/demo/store/Provider";
import { JobApplicationContextProvider } from "@/src/components/shared/JobApplicationForm/store/Provider";
import { LoginModalContextProvider } from "@/src/components/Modals/LoginModal/store/Provider";
import { PaymentContextProvider } from "@/src/components/shared/Payment/store/Provider";
import { PricingModalContextProvider } from "@/src/components/Modals/PricingModal/store/Provider";
import React from "react";
import { RegisterModalContextProvider } from "@/src/components/Modals/RegisterModal/store/Provider";
import combineProviders from "./shared/combineProviders";
import { usePathname } from "next/navigation";

// Base providers that are needed everywhere
const baseProviders = [
  ApplicationContextProvider,
  LoginModalContextProvider,
  RegisterModalContextProvider,
  AppWithGoogleAuthContextProvider,
  AppWithMicrosoftAuthContextProvider,
  JobApplicationContextProvider,
];

// Providers that are only needed in localized routes
const localizedProviders = [
  BookDiscoveryCallContextProvider,
  DemoContextProvider,
  PricingModalContextProvider,
  PaymentContextProvider,

  // Dashboard
  DashboardInterviewsContextProvider,
  DashboardInterviewContextProvider,
  DashboardJobsContextProvider,
  DashboardCreateCompanyContextProvider,
  DashboardMenuContextProvider,
  DashboardCompanyContextProvider,
  DashboardCandidatesContextProvider,
  DashboardJobApplicationsContextProvider,
  DashboardProfileContextProvider,
  DashboardBillingContextProvider,
  DashboardEmailIntegrationContextProvider,
  // Dashboard Admin
  DashboardAdminUsersContextProvider,
  DashboardAdminJobsContextProvider,
  DashboardAdminInterviewsContextProvider,
];

const AppContextProviders: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const localeCodes = APP_CONSTANTS.LOCALES.LANGUAGES.map((lang) =>
    lang.CODE.toLowerCase()
  );
  const isLocalizedRoute = new RegExp(`^/(${localeCodes.join("|")})(/|$)`).test(
    pathname
  );

  const providers = isLocalizedRoute
    ? [...baseProviders, ...localizedProviders]
    : baseProviders;

  return combineProviders(providers)({ children });
};

export default AppContextProviders;
