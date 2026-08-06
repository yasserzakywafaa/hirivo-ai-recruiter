import { JobStatus } from "@/src/lib/types/job";

export interface JobStatusInfo {
  color: "warning" | "error" | "info" | "success" | "default";
  label: string;
  backgroundColor?: string;
  textColor?: string;
}

export const getJobStatusInfo = (
  status: JobStatus,
  t?: (key: string) => string
): JobStatusInfo => {
  const getLabel = (statusKey: string) => {
    if (t) {
      return t(`DASHBOARD.PAGES.JOBS.JOB.STATUS.${statusKey}`);
    }
    return statusKey.replace("_", " ");
  };

  switch (status) {
    case JobStatus.ACTIVE:
      return { color: "success", label: getLabel("ACTIVE") };
    case JobStatus.PAUSED:
      return { color: "warning", label: getLabel("PAUSED") };
    case JobStatus.ARCHIVED:
      return { color: "error", label: getLabel("ARCHIVED") };
    default:
      return { color: "default", label: "UNKNOWN" };
  }
};

export const getJobStatusColor = (
  status: JobStatus
): JobStatusInfo["color"] => {
  return getJobStatusInfo(status).color;
};

export const getJobStatusLabel = (
  status: JobStatus,
  t?: (key: string) => string
) => getJobStatusInfo(status, t).label;
