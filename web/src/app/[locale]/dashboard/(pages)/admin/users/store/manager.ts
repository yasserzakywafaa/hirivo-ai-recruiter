import { ApiResponse, ApiResponseWithPaging } from "@/src/lib/types/types";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { DashboardAdminUsersStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { UserStatusEnum } from "@/src/lib/types/user";
import { UserWithCompanyAndJobsCount } from "./state";
import { collapseGridRow } from "@yasserzakywafaa/client-core/web/motion";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { pageAfterDelete } from "@/src/lib/utils/pageAfterDelete";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

export interface DashboardAdminUsersManager {
  setUp: () => Promise<void>;
  handleFetchAllUsers: (pageNumber: number, pageSize: number) => Promise<void>;
  fetchUserInfo: (userId: string) => Promise<void>;
  handlePaginationChange: (
    pageNumber: number,
    pageSize: number
  ) => Promise<void>;
  handleBlockUser: (userId: string) => Promise<void>;
  handleUnblockUser: (userId: string) => Promise<void>;
  handleDeleteUser: (userId: string) => Promise<void>;
}

export const useDashboardAdminUsersManager = (
  store: DashboardAdminUsersStore
): DashboardAdminUsersManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const t = useTranslations("DASHBOARD.PAGES.ADMIN");

  const setUp = async (): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);

      await handleFetchAllUsers(
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleFetchAllUsers = async (
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<void> => {
    try {
      const usersResponse = await axiosInstance.get<
        ApiResponseWithPaging<UserWithCompanyAndJobsCount[]>
      >(END_POINTS.ADMIN.USERS.GET_ALL_USERS, {
        params: {
          pageNumber,
          pageSize,
        },
      });

      store.setUsers(usersResponse.data.results);
      store.setPaging(usersResponse.data.paging);
    } catch (error) {
      throw error;
    }
  };

  const fetchUserInfo = async (userId: string): Promise<void> => {
    const userResponse = await axiosInstance.get<
      ApiResponse<UserWithCompanyAndJobsCount>
    >(END_POINTS.ADMIN.USERS.GET_USER_BY_ID(userId));
    store.setUsers([userResponse.data.results]);
  };

  const handlePaginationChange = async (
    pageNumber: number,
    pageSize: number
  ): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);
      await handleFetchAllUsers(pageNumber, pageSize);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleBlockUser = async (userId: string): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);
      await axiosInstance.put(END_POINTS.ADMIN.USERS.BLOCK_USER(userId), {
        status: UserStatusEnum.blocked,
      });

      Notify({
        content: t("USERS.NOTIFICATIONS.USER_BLOCKED_SUCCESS"),
        type: ToastTypes.Success,
      });

      await handleFetchAllUsers(
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleUnblockUser = async (userId: string): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);
      await axiosInstance.put(END_POINTS.ADMIN.USERS.UNBLOCK_USER(userId), {
        status: UserStatusEnum.active,
      });

      Notify({
        content: t("USERS.NOTIFICATIONS.USER_UNBLOCKED_SUCCESS"),
        type: ToastTypes.Success,
      });

      await handleFetchAllUsers(
        store.state.paging.pageNumber,
        store.state.paging.pageSize
      );
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleDeleteUser = async (userId: string): Promise<void> => {
    if (!auth.user) {
      return;
    }

    try {
      store.setIsFetching(true);
      await axiosInstance.delete(END_POINTS.ADMIN.USERS.DELETE_USER(userId));

      Notify({
        content: t("USERS.NOTIFICATIONS.USER_DELETED_SUCCESS"),
        type: ToastTypes.Success,
      });

      store.setIsFetching(false);
      const { users, paging } = store.state;
      await collapseGridRow(userId, () =>
        handleFetchAllUsers(
          pageAfterDelete(paging, users.length),
          paging.pageSize
        )
      );
    } catch (error) {
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  return {
    setUp,
    handleFetchAllUsers,
    handlePaginationChange,
    handleBlockUser,
    handleUnblockUser,
    handleDeleteUser,
    fetchUserInfo,
  };
};
