import { createContext } from "react";
import type { FileRecord } from "@/types/api";

export interface FilesContextValue {
  files: FileRecord[];
  isLoading: boolean;
  /** True only for the very first load (used to decide skeleton vs. stale content). */
  isInitialLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  /** Insert a freshly uploaded record immediately, then re-sync with the server. */
  addUploaded: (record: FileRecord) => void;
}

export const FilesContext = createContext<FilesContextValue | null>(null);
