import { isAxiosError, type AxiosProgressEvent } from "axios";
import { api, skipAuthRedirect } from "@/services/api";
import type { FileRecord } from "@/types/api";

/** Matches spring.servlet.multipart.max-file-size=50MB (Spring's MB is 1024², DataSize semantics). */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export interface UploadOptions {
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/** Parse `filename*=UTF-8''…` or `filename="…"` from a Content-Disposition header. */
export function filenameFromContentDisposition(header: string | undefined | null): string | null {
  if (!header) return null;
  const star = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/.exec(header);
  if (star?.[1]) {
    try {
      return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ""));
    } catch {
      /* fall through */
    }
  }
  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(header);
  return plain?.[1]?.trim() || null;
}

/** With responseType "blob", error bodies arrive as Blobs — turn JSON error bodies back into objects. */
async function normaliseBlobError(error: unknown): Promise<never> {
  if (isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      error.response.data = JSON.parse(text);
    } catch {
      error.response.data = undefined;
    }
  }
  throw error;
}

export const fileService = {
  async list(): Promise<FileRecord[]> {
    const { data } = await api.get<FileRecord[]>("/api/files");
    return Array.isArray(data) ? data : [];
  },

  /** Session probe used on page load. A 401 here just means "not logged in", so it skips the global expiry handler. */
  async probeSession(): Promise<FileRecord[]> {
    const { data } = await api.get<FileRecord[]>("/api/files", { headers: skipAuthRedirect });
    return Array.isArray(data) ? data : [];
  },

  async upload(file: File, { onProgress, signal }: UploadOptions = {}): Promise<FileRecord> {
    const form = new FormData();
    // The backend reads @RequestParam("file") — the field name must be exactly "file".
    form.append("file", file);
    // No explicit Content-Type: the browser/Axios adds multipart/form-data with the correct boundary.
    const { data } = await api.post<FileRecord>("/api/files/upload", form, {
      signal,
      timeout: 0, // large uploads on slow links shouldn't be cut off by the default timeout
      onUploadProgress: (event: AxiosProgressEvent) => {
        if (!onProgress) return;
        const total = event.total ?? file.size;
        if (total > 0) onProgress(Math.min(100, Math.round((event.loaded / total) * 100)));
      },
    });
    return data;
  },

  /**
   * Downloads a file via the authenticated endpoint and triggers a browser save.
   * The backend's CORS config does not expose Content-Disposition, so cross-origin the
   * header is usually unreadable; the record's original filename is the fallback.
   */
  async download(record: Pick<FileRecord, "id" | "originalFilename">): Promise<void> {
    const response = await api
      .get<Blob>(`/api/files/download/${record.id}`, { responseType: "blob", timeout: 0 })
      .catch(normaliseBlobError);

    const headerName = filenameFromContentDisposition(response.headers["content-disposition"] as string | undefined);
    const filename = headerName || record.originalFilename || `file-${record.id}`;

    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Give the browser a moment to start the download before revoking.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  },
};
