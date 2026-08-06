import { DBCollectionsEnum } from "../models/mongoDb";
import { User } from "../models/types/user";
import { updateDocument } from "../models/mongoDb/crudOperations";

export interface ConsumptionResult {
  success: boolean;
  consumedFromSubscription: number;
  consumedFromTopups: number;
  remainingSubscriptionMinutes: number;
  remainingTopupMinutes: number;
  error?: string;
}

export const getTotalAvailableMinutes = (user: User): number => {
  const subscriptionMinutes = user.subscription?.maxAllowed || 0;
  const topupMinutes =
    user.topups?.reduce((total, topup) => total + topup.remainingMinutes, 0) ||
    0;

  return subscriptionMinutes + topupMinutes;
};

export const consumeMinutes = async (
  userId: string,
  minutesToConsume: number,
  user: User
): Promise<ConsumptionResult> => {
  try {
    let remainingToConsume = minutesToConsume;
    let consumedFromSubscription = 0;
    let consumedFromTopups = 0;

    const updatedTopups = [...(user.topups || [])];

    // First, consume from subscription
    if (user.subscription && user.subscription.maxAllowed > 0) {
      const availableSubscriptionMinutes = user.subscription.maxAllowed;
      const canConsumeFromSubscription = Math.min(
        remainingToConsume,
        availableSubscriptionMinutes
      );

      if (canConsumeFromSubscription > 0) {
        consumedFromSubscription = canConsumeFromSubscription;
        remainingToConsume -= canConsumeFromSubscription;
      }
    }

    // Then, consume from topups (FIFO - first in, first out)
    if (remainingToConsume > 0 && updatedTopups.length > 0) {
      for (let i = 0; i < updatedTopups.length && remainingToConsume > 0; i++) {
        const topup = updatedTopups[i];
        if (topup.remainingMinutes > 0) {
          const canConsumeFromTopup = Math.min(
            remainingToConsume,
            topup.remainingMinutes
          );

          topup.consumedMinutes += canConsumeFromTopup;
          topup.remainingMinutes -= canConsumeFromTopup;
          consumedFromTopups += canConsumeFromTopup;
          remainingToConsume -= canConsumeFromTopup;
        }
      }
    }

    // If we couldn't consume all requested minutes, return error
    if (remainingToConsume > 0) {
      return {
        success: false,
        consumedFromSubscription,
        consumedFromTopups,
        remainingSubscriptionMinutes: user.subscription?.maxAllowed || 0,
        remainingTopupMinutes: updatedTopups.reduce(
          (total, t) => total + t.remainingMinutes,
          0
        ),
        error: `Insufficient minutes. Requested: ${minutesToConsume}, Available: ${
          minutesToConsume - remainingToConsume
        }`,
      };
    }

    // Update user in database
    await updateDocument(
      userId,
      {
        minutesCounter: user.minutesCounter + minutesToConsume,
        topups: updatedTopups,
      },
      DBCollectionsEnum.users
    );

    return {
      success: true,
      consumedFromSubscription,
      consumedFromTopups,
      remainingSubscriptionMinutes:
        (user.subscription?.maxAllowed || 0) - consumedFromSubscription,
      remainingTopupMinutes: updatedTopups.reduce(
        (total, t) => total + t.remainingMinutes,
        0
      ),
    };
  } catch (error) {
    console.error(`❌ Error consuming minutes for user ${userId}:`, error);
    return {
      success: false,
      consumedFromSubscription: 0,
      consumedFromTopups: 0,
      remainingSubscriptionMinutes: 0,
      remainingTopupMinutes: 0,
      error: `Failed to consume minutes: ${error}`,
    };
  }
};

export const getMinutesBreakdown = (user: User) => {
  const subscriptionMinutes = user.subscription?.maxAllowed || 0;
  const topupMinutes =
    user.topups?.reduce((total, topup) => total + topup.remainingMinutes, 0) ||
    0;
  const totalAvailable = subscriptionMinutes + topupMinutes;
  const consumed = user.minutesCounter;
  const remaining = totalAvailable - consumed;

  return {
    subscriptionMinutes,
    topupMinutes,
    totalAvailable,
    consumed,
    remaining,
    topups: user.topups || [],
  };
};
