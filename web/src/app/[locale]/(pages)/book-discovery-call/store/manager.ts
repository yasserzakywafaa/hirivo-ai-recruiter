import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import { BookDiscoveryCallFormState } from "./state";
import { BookDiscoveryCallStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import axios from "axios";
import axiosInstance from "@/src/lib/api/axiosInstance";

export interface BookDiscoveryCallManager {
  handleUpdateBookDiscoveryCallForm: (key: string, value: string) => void;
  handleSubmitBookDiscoveryCallForm: (
    state: BookDiscoveryCallFormState
  ) => Promise<void>;
}

export const useBookDiscoveryCallManager = (
  store: BookDiscoveryCallStore
): BookDiscoveryCallManager => {
  const handleUpdateBookDiscoveryCallForm = (
    key: string,
    value: string
  ): void => {
    store.updateBookDiscoveryCallForm(key, value);
  };

  const handleSubmitBookDiscoveryCallForm = async (
    formState: BookDiscoveryCallFormState
  ) => {
    store.handleIsFetching(true);

    try {
      await axiosInstance.post(
        END_POINTS.CONTACT.BOOK_DISCOVERY_CALL,
        {
          ...formState,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
        }
      );

      Notify({
        content: "Email sent successfully",
        type: ToastTypes.Success,
      });

      store.resetFormState();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        Notify({
          content: error.response.statusText,
          type: ToastTypes.Error,
        });
      } else {
        Notify({
          content: `Oops! Something went wrong.\n${error}`,
          type: ToastTypes.Error,
        });
      }
      throw new Error(`❌  Failed to send email!  ${error}`);
    } finally {
      store.handleIsFetching(false);
    }
  };

  return {
    handleUpdateBookDiscoveryCallForm,
    handleSubmitBookDiscoveryCallForm,
  };
};
