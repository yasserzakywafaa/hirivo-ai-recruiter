"use client";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { useTranslations } from "next-intl";

const useJobFormStaticOptions = () => {
  const t = useTranslations();

  const jobTypes = () => [
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_TYPE.OPTIONS.FULL_TIME")}`,
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_TYPE.OPTIONS.PART_TIME")}`,
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_TYPE.OPTIONS.CONTRACT")}`,
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.JOB_TYPE.OPTIONS.FREELANCE")}`,
  ];

  const seniorityLevels = ["", "Entry", "Mid", "Senior", "Lead"];
  const urgencyOptions = () => [
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.URGENCY.OPTIONS.ASAP")}`,
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.URGENCY.OPTIONS.WITHIN_A_WEEK"
    )}`,
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.URGENCY.OPTIONS.WITHIN_A_MONTH"
    )}`,
  ];

  const technologiesList = () => [
    "React",
    "Node.js",
    "Python",
    "Java",
    "TypeScript",
    "AWS",
    "Docker",
    "Kubernetes",
    "GraphQL",
    "PostgreSQL",
  ];

  const timezones = () => [
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.OPTIONS.EUROPE_BERLIN"
    )}`,
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.OPTIONS.EUROPE_LONDON"
    )}`,
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.OPTIONS.AMERICA_NEW_YORK"
    )}`,
    `${t("DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.OPTIONS.ASIA_DUBAI")}`,
    `${t(
      "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.TIMEZONE.OPTIONS.ASIA_KOLKATA"
    )}`,
  ];

  const customTavusConfig = {
    replicaId: "rc2146c13e81",
    replicaName: "Olivia",
    personaId: "pe13ed370726",
    personaName: "AI_Interviewer",
    useDynamicConfig: true,
  };

  return {
    jobTypes: jobTypes(),
    seniorityLevels: seniorityLevels,
    urgencyOptions: urgencyOptions(),
    currencies: APP_CONSTANTS.CURRENCIES,
    technologiesList: technologiesList(),
    timezones: timezones(),
    customTavusConfig: customTavusConfig,
  };
};

export default useJobFormStaticOptions;
