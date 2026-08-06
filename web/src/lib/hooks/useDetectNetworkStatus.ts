"use client";

import { useState } from "react";

interface UserDetectNetworkStatusState {
  online: boolean;
  status: string;
}

const useDetectNetworkStatus = () => {
  const [currentNetworkStatus, setCurrentNetworkStatus] =
    useState<UserDetectNetworkStatusState>({
      online: navigator.onLine,
      status: navigator.onLine ? "🟢 ONLINE" : "🔴 OFFLINE",
    });

  /**
   * Listen for a change in network status
   */
  window.addEventListener("online", (e) => {
    console.log("🟢 You are ONLINE");
    setCurrentNetworkStatus({
      ...currentNetworkStatus,
      online: true,
      status: "🟢 ONLINE",
    });
  });

  window.addEventListener("offline", (e) => {
    console.log("🔴 You are OFFLINE");
    setCurrentNetworkStatus({
      ...currentNetworkStatus,
      online: false,
      status: "🔴 OFFLINE",
    });
  });

  return [currentNetworkStatus];
};

export default useDetectNetworkStatus;
