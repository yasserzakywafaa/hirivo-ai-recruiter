import { UserStatusEnum } from "../types/user";

export interface StatusInfo {
  color: "warning" | "error" | "info" | "success" | "default";
  label: string;
  backgroundColor?: string;
  textColor?: string;
}

export const getUserStatusInfo = (
  status: UserStatusEnum,
  t?: (key: string) => string
): StatusInfo => {
  const getLabel = (statusKey: string) => {
    if (t) {
      return t(`COMPONENTS.USERS_STATUS.${statusKey}`);
    }
    return statusKey.replace("_", " ");
  };

  switch (status) {
    case UserStatusEnum.active:
      return {
        color: "success",
        label: getLabel("ACTIVE"),
      };
    case UserStatusEnum.blocked:
      return {
        color: "error",
        label: getLabel("BLOCKED"),
      };
    default:
      return {
        color: "default",
        label: "UNKNOWN",
      };
  }
};

export const getUserStatusColor = (
  status: UserStatusEnum
): StatusInfo["color"] => {
  return getUserStatusInfo(status).color;
};

export const getUserStatusLabel = (
  status: UserStatusEnum,
  t?: (key: string) => string
): string => {
  return getUserStatusInfo(status, t).label;
};
