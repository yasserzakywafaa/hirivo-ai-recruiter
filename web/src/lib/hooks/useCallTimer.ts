import { useEffect, useRef, useState } from "react";

import { DailyCall } from "@daily-co/daily-js";

interface UseCallTimerResult {
  seconds: number;
  display: string;
  stopTimer: () => void;
}

export const useCallTimer = (
  dailyCallObject: DailyCall | null
): UseCallTimerResult => {
  const [seconds, setSeconds] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = () => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (!dailyCallObject) return;

    const handleJoin = () => {
      setSeconds(0);
      startTimer();
    };

    const handleLeave = () => {
      stopTimer();
    };

    dailyCallObject.on("joined-meeting", handleJoin);
    dailyCallObject.on("left-meeting", handleLeave);

    return () => {
      dailyCallObject.off("joined-meeting", handleJoin);
      dailyCallObject.off("left-meeting", handleLeave);
      stopTimer();
    };
  }, [dailyCallObject]);

  const minutes = Math.floor(seconds / 60);
  const display = `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`;

  return { seconds, display, stopTimer };
};
