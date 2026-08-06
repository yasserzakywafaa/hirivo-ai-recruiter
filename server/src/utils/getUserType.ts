import { SubscriptionPlanEnum, User, UserType } from "../models/types";

const getUserType = (user: User): UserType => {
  return {
    isFreeUser:
      !user.isPaidUser && user.subscription?.type === SubscriptionPlanEnum.Free,
    isPaidUser: user.subscription?.type !== SubscriptionPlanEnum.Free,
    isBasicUser: user.subscription?.type === SubscriptionPlanEnum.Basic,
    isStandardUser: user.subscription?.type === SubscriptionPlanEnum.Standard,
    isGrowthUser: user.subscription?.type === SubscriptionPlanEnum.Growth,
    isEnterpriseUser:
      user.subscription?.type === SubscriptionPlanEnum.Enterprise,
  };
};

export default getUserType;
