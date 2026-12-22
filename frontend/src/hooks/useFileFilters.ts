import { useMemo } from "react";
import type { FileRecord } from "@/types/api";
import type { FileCategory, SortDirection, SortKey } from "@/types/files";
import { getFileCategory } from "@/utils/fileTypes";
import { parseBackendDate } from "@/utils/format";

export interface FileFilterOptions {
  query: string;
  category: FileCategory | "all";
  sortKey: SortKey;
  sortDirection: SortDirection;
}

/**
 * Date sort uses uploadedAt when present; otherwise the auto-increment id, which follows upload order.
 */
function dateValue(file: FileRecord): number {
  return parseBackendDate(file.uploadedAt)?.getTime() ?? file.id;
}

export function useFileFilters(files: FileRecord[], { query, category, sortKey, sortDirection }: FileFilterOptions) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = files.filter((file) => {
      if (q && !file.originalFilename.toLowerCase().includes(q)) return false;
      if (category !== "all" && getFileCategory(file.originalFilename) !== category) return false;
      return true;
    });
    const dir = sortDirection === "asc" ? 1 : -1;
    const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });
    return filtered.sort((a, b) => {
      let cmp: number;
      if (sortKey === "name") cmp = collator.compare(a.originalFilename, b.originalFilename);
      else if (sortKey === "size") cmp = (Number(a.fileSize) || 0) - (Number(b.fileSize) || 0);
      else cmp = dateValue(a) - dateValue(b);
      return cmp * dir || b.id - a.id;
    });
  }, [files, query, category, sortKey, sortDirection]);
}
