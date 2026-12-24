import { getMorphLinkState } from "@yasserzakywafaa/client-core/web/motion/grid/next";
import { useMorph } from "@yasserzakywafaa/client-core/web/motion";
import { usePathname } from "next/navigation";

/** For a page opened from a list: the styles that let the row grow into it, and the name that was clicked. */
export const useOpenedPage = () => {
  const pathname = usePathname();
  const morph = useMorph(pathname);

  return { morph, openedName: getMorphLinkState(pathname)?.name };
};
