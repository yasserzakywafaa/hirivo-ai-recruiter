import { JobApplicationStatus } from "@/src/lib/types/job";

export interface StatusInfo {
  color: "warning" | "error" | "info" | "success" | "default" | "primary";
  label: string;
  backgroundColor?: string;
  textColor?: string;
}

export const getJobApplicationStatusInfo = (
  status: JobApplicationStatus,
  t?: (key: string) => string
): StatusInfo => {
  const getLabel = (statusKey: string) => {
    if (t) {
      return t(`DASHBOARD.PAGES.JOBS.JOB_APPLICATIONS.JOB_APPLICATION.STATUS.${statusKey}`);
    }
    return statusKey.replace("_", " ");
  };

  switch (status) {
    case JobApplicationStatus.PENDING_INTERVIEW:
      return {
        color: "info",
        label: getLabel("PENDING_INTERVIEW"),
      };
    case JobApplicationStatus.NOT_MATCHED:
      return {
        color: "warning",
        label: getLabel("NOT_MATCHED"),
      };
    case JobApplicationStatus.INTERVIEWED:
      return {
        color: "success",
        label: getLabel("INTERVIEWED"),
      };
    case JobApplicationStatus.REJECTED:
      return {
        color: "error",
        label: getLabel("REJECTED"),
      };
      case JobApplicationStatus.SHORTLISTED:
        return {
          color: "primary",
          label: getLabel("SHORTLISTED"),
        }
    default:
      return {
        color: "default",
        label: "UNKNOWN",
      };
  }
};

export const getJobApplicationStatusColor = (
  status: JobApplicationStatus
): StatusInfo["color"] => {
  return getJobApplicationStatusInfo(status).color;
};

export const getJobApplicationStatusLabel = (
  status: JobApplicationStatus,
  t?: (key: string) => string
): string => {
  return getJobApplicationStatusInfo(status, t).label;
};
