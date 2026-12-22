import { useCallback, useState } from "react";
import { toast } from "sonner";
import { fileService } from "@/services/fileService";
import type { FileRecord } from "@/types/api";
import { parseApiError } from "@/utils/errors";

/** Tracks in-flight downloads per file id and reports success/failure via toasts. */
export function useDownload() {
  const [pending, setPending] = useState<Set<number>>(() => new Set());

  const download = useCallback(async (file: FileRecord) => {
    setPending((prev) => new Set(prev).add(file.id));
    try {
      await fileService.download(file);
      toast.success("Download started", { description: file.originalFilename });
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 401) return; // session-expired toast + redirect handled globally
      const message =
        parsed.status === 404
          ? "This file is no longer available on the server."
          : parsed.status === 403
            ? "You don't have access to this file."
            : parsed.message;
      toast.error("Download failed", { description: message });
    } finally {
      setPending((prev) => {
        const next = new Set(prev);
        next.delete(file.id);
        return next;
      });
    }
  }, []);

  const isDownloading = useCallback((id: number) => pending.has(id), [pending]);
  return { download, isDownloading };
}
