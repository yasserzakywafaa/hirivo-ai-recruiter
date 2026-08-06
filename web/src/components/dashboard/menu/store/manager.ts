import { DashboardMenuStore } from "./store";

export interface DashboardMenuManager {
  setUp: () => void;
}

export const useDashboardMenuManager = (
  store: DashboardMenuStore
): DashboardMenuManager => {
  const setUp = async (): Promise<void> => {
    try {
      store.setIsFetching(true);
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    setUp,
  };
};
