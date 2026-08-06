import { User } from "@/src/lib/types/user";

export interface MinutesConsumptionStatus {
  hasConsumedLimit: boolean;
  totalAvailableMinutes: number;
  consumedMinutes: number;
  remainingMinutes: number;
  usagePercentage: number;
}

/**
 * Check if a company admin user has consumed their minutes limit
 * @param user The company admin user
 * @returns MinutesConsumptionStatus object with consumption details
 */
export const checkMinutesConsumption = (
  user: User | null
): MinutesConsumptionStatus => {
  if (!user || !user.subscription) {
    return {
      hasConsumedLimit: false,
      totalAvailableMinutes: 0,
      consumedMinutes: 0,
      remainingMinutes: 0,
      usagePercentage: 0,
    };
  }

  // Calculate total available minutes (subscription + topups)
  const subscriptionMinutes = user.subscription.maxAllowed || 0;
  const topupMinutes =
    user.topups?.reduce((total, topup) => total + topup.remainingMinutes, 0) ||
    0;
  const totalAvailableMinutes = subscriptionMinutes + topupMinutes;

  // Get consumed minutes
  const consumedMinutes = user.minutesCounter || 0;

  // Calculate remaining minutes
  const remainingMinutes = Math.max(0, totalAvailableMinutes - consumedMinutes);

  // Calculate usage percentage
  const usagePercentage =
    totalAvailableMinutes > 0
      ? (consumedMinutes / totalAvailableMinutes) * 100
      : 0;

  // Check if limit is consumed (when remaining minutes is 0 or less)
  const hasConsumedLimit = remainingMinutes <= 0;

  return {
    hasConsumedLimit,
    totalAvailableMinutes,
    consumedMinutes,
    remainingMinutes,
    usagePercentage,
  };
};
