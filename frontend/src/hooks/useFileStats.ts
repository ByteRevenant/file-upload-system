import { useMemo } from "react";
import { subDays } from "date-fns";
import type { FileRecord } from "@/types/api";
import type { FileCategory } from "@/types/files";
import { getFileCategory } from "@/utils/fileTypes";
import { parseBackendDate } from "@/utils/format";

export interface FileStats {
  totalFiles: number;
  totalBytes: number;
  /** Files uploaded in the last 7 days; null when the backend didn't send upload dates. */
  recentCount: number | null;
  hasDates: boolean;
  categories: { category: FileCategory; count: number; bytes: number }[];
  largest: FileRecord | null;
}

export function useFileStats(files: FileRecord[]): FileStats {
  return useMemo(() => {
    const byCategory = new Map<FileCategory, { count: number; bytes: number }>();
    let totalBytes = 0;
    let largest: FileRecord | null = null;
    let datedCount = 0;
    let recent = 0;
    const weekAgo = subDays(new Date(), 7);

    for (const file of files) {
      const size = Number(file.fileSize) || 0;
      totalBytes += size;
      if (!largest || size > (Number(largest.fileSize) || 0)) largest = file;
      const cat = getFileCategory(file.originalFilename);
      const entry = byCategory.get(cat) ?? { count: 0, bytes: 0 };
      entry.count++;
      entry.bytes += size;
      byCategory.set(cat, entry);
      const date = parseBackendDate(file.uploadedAt);
      if (date) {
        datedCount++;
        if (date >= weekAgo) recent++;
      }
    }

    const hasDates = files.length > 0 && datedCount === files.length;
    return {
      totalFiles: files.length,
      totalBytes,
      recentCount: files.length === 0 ? 0 : hasDates ? recent : null,
      hasDates,
      categories: [...byCategory.entries()]
        .map(([category, v]) => ({ category, ...v }))
        .sort((a, b) => b.count - a.count || b.bytes - a.bytes),
      largest,
    };
  }, [files]);
}
