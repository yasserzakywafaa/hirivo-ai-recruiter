import CONFIG from "../config";
import { SubscriptionPlanEnum } from "../models/types/user";

export const getConfigValueByPlan = (plan: SubscriptionPlanEnum) => {
  switch (plan) {
    case SubscriptionPlanEnum.Free:
      return CONFIG.MAX_MINUTES_LIMIT_FREE;
    case SubscriptionPlanEnum.Basic:
      return CONFIG.MAX_MINUTES_LIMIT_BASIC;
    case SubscriptionPlanEnum.Standard:
      return CONFIG.MAX_MINUTES_LIMIT_STANDARD;
    case SubscriptionPlanEnum.Growth:
      return CONFIG.MAX_MINUTES_LIMIT_GROWTH;
    case SubscriptionPlanEnum.Enterprise:
      return CONFIG.MAX_MINUTES_LIMIT_ENTERPRISE;
  }
};
