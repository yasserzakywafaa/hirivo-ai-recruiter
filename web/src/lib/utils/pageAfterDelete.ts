import { PagingInfo } from "@/src/lib/types/types";

/** The page to load after deleting a row: the previous one when it was the last row of its page. */
export const pageAfterDelete = (paging: PagingInfo, rowsCount: number): number =>
  rowsCount <= 1 ? Math.max(1, paging.pageNumber - 1) : paging.pageNumber;
