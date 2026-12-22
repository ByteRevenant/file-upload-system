import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FilesContext, type FilesContextValue } from "@/context/files-context";
import { fileService } from "@/services/fileService";
import type { FileRecord } from "@/types/api";
import { parseApiError } from "@/utils/errors";

export function FilesProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    setIsLoading(true);
    try {
      const data = await fileService.list();
      if (id !== requestId.current) return;
      setFiles(data);
      setError(null);
    } catch (err) {
      if (id !== requestId.current) return;
      const parsed = parseApiError(err);
      // 401 is handled globally (redirect to login); don't flash an error state for it.
      if (parsed.status !== 401) setError(parsed.message);
    } finally {
      if (id === requestId.current) {
        setIsLoading(false);
        setHasLoaded(true);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addUploaded = useCallback(
    (record: FileRecord) => {
      setFiles((prev) => [record, ...prev.filter((f) => f.id !== record.id)]);
      void refresh();
    },
    [refresh],
  );

  const value = useMemo<FilesContextValue>(
    () => ({ files, isLoading, isInitialLoading: isLoading && !hasLoaded, error, refresh, addUploaded }),
    [files, isLoading, hasLoaded, error, refresh, addUploaded],
  );

  return <FilesContext.Provider value={value}>{children}</FilesContext.Provider>;
}
