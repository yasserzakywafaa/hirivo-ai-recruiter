"use client";

import { createMorphRow } from "@yasserzakywafaa/client-core/web/motion/grid/next";

/** The DataGrid `row` slot of every list: the row grows into the page at `row.path` (with the locale). */
export const MorphGridRow = createMorphRow<{ id: string; path: string }>(
  (_, row) => row.path
);
