import { useEffect, useState } from "react";

export type LoadStatus = "loading" | "ready" | "failed";

/**
 * Loads what a page shows for `id`. It is "loading" until the answer for this very
 * id is there, so the previous item is never shown in its place. `load` stores its
 * data only while `isCurrent()`: an answer for a page the user has left is dropped.
 */
export const useLoadById = (
  id: string,
  load: (id: string, isCurrent: () => boolean) => Promise<unknown>
): LoadStatus => {
  const [answer, setAnswer] = useState<{ id: string; status: LoadStatus }>();

  useEffect(() => {
    let isCurrent = true;

    const run = async () => {
      let status: LoadStatus = "ready";
      try {
        await load(id, () => isCurrent);
      } catch (error) {
        console.error("❌ Failed to load the page's data:", error);
        status = "failed";
      }
      if (isCurrent) setAnswer({ id, status });
    };
    if (id) void run();

    return () => {
      isCurrent = false;
    };
  }, [id]);

  return answer?.id === id ? answer.status : "loading";
};
