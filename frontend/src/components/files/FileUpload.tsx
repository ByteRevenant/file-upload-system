import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, CheckCircle2, CloudUpload, RotateCcw, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/common/Spinner";
import { FileIcon } from "@/components/files/FileIcon";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useFiles } from "@/hooks/useFiles";
import { cn } from "@/lib/utils";
import { MAX_UPLOAD_BYTES, fileService } from "@/services/fileService";
import { parseApiError } from "@/utils/errors";
import { getFileTypeLabel } from "@/utils/fileTypes";
import { formatBytes } from "@/utils/format";

type Phase = "idle" | "selected" | "uploading" | "success" | "error";

function validate(file: File): string | null {
  if (file.size === 0) return "This file is empty. Choose a file with some content.";
  if (file.size > MAX_UPLOAD_BYTES) {
    return `This file is ${formatBytes(file.size)}. The maximum upload size is ${formatBytes(MAX_UPLOAD_BYTES, 0)}.`;
  }
  return null;
}

interface FileUploadProps {
  /** Tighter layout for embedding on the dashboard. */
  compact?: boolean;
  className?: string;
  onUploaded?: () => void;
}

export function FileUpload({ compact = false, className, onUploaded }: FileUploadProps) {
  const { addUploaded } = useFiles();
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const selectFile = useCallback((next: File | undefined | null) => {
    if (!next) return;
    window.clearTimeout(resetTimer.current);
    const problem = validate(next);
    setFile(next);
    setProgress(0);
    if (problem) {
      setError(problem);
      setPhase("error");
      toast.error("Can't upload this file", { description: problem });
    } else {
      setError(null);
      setPhase("selected");
    }
  }, []);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    window.clearTimeout(resetTimer.current);
    setFile(null);
    setPhase("idle");
    setProgress(0);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  const upload = useCallback(async () => {
    if (!file || validate(file)) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("uploading");
    setProgress(0);
    setError(null);
    try {
      const record = await fileService.upload(file, { onProgress: setProgress, signal: controller.signal });
      setProgress(100);
      setPhase("success");
      toast.success("Upload complete", { description: file.name });
      addUploaded(record);
      onUploaded?.();
      resetTimer.current = window.setTimeout(clear, 2200);
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.message === "Request cancelled.") {
        setPhase("selected");
        setProgress(0);
        toast.message("Upload cancelled");
        return;
      }
      if (parsed.status === 401) {
        setPhase("selected");
        return; // global handler redirects to /login
      }
      // An oversize request can make the server drop the connection before CORS headers are sent,
      // which the browser reports as a network error.
      const message = parsed.status === 413 ? "This file exceeds the 50 MB upload limit." : parsed.message;
      setError(message);
      setPhase("error");
      toast.error("Upload failed", { description: message });
    } finally {
      abortRef.current = null;
    }
  }, [file, addUploaded, onUploaded, clear]);

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    selectFile(e.target.files?.[0]);
    e.target.value = ""; // allow re-selecting the same file
  };

  const busy = phase === "uploading";

  const onDragEnter = (e: DragEvent) => {
    e.preventDefault();
    if (busy) return;
    dragDepth.current++;
    setIsDragging(true);
  };
  const onDragLeave = (e: DragEvent) => {
    e.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };
  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = busy ? "none" : "copy";
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (busy) return;
    const dropped = e.dataTransfer.files;
    if (dropped.length > 1) toast.message("One file at a time", { description: `Selected "${dropped[0].name}".` });
    selectFile(dropped[0]);
  };

  const openPicker = () => !busy && inputRef.current?.click();

  return (
    <div className={cn("space-y-4", className)}>
      <div
        role="button"
        tabIndex={busy ? -1 : 0}
        aria-disabled={busy}
        aria-label="Choose a file to upload, or drag and drop it here"
        aria-describedby="upload-hint"
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed text-center transition-all duration-200 outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/30",
          compact ? "px-4 py-8" : "px-6 py-14 sm:py-16",
          isDragging
            ? "scale-[1.01] border-primary bg-accent/70"
            : "border-border bg-gradient-to-b from-muted/30 to-muted/60 hover:border-primary/50 hover:bg-accent/40",
          busy && "pointer-events-none opacity-60",
        )}
      >
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <span
          className={cn(
            "relative flex items-center justify-center rounded-2xl bg-card text-primary shadow-lift ring-1 ring-border transition-transform duration-300",
            compact ? "size-12" : "size-14",
            isDragging ? "-translate-y-1 scale-110" : "group-hover:-translate-y-0.5",
          )}
        >
          <CloudUpload className={compact ? "size-6" : "size-7"} aria-hidden="true" />
        </span>
        <p className={cn("relative font-medium text-foreground", compact ? "mt-3 text-sm" : "mt-4 text-base")}>
          {isDragging ? (
            "Drop to select this file"
          ) : (
            <>
              <span className="text-primary">Click to browse</span> or drag and drop
            </>
          )}
        </p>
        <p id="upload-hint" className="relative mt-1 text-xs text-muted-foreground">
          Any file type · up to 50 MB
        </p>
        <input ref={inputRef} type="file" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onInputChange} />
      </div>

      {file && (
        <div
          className={cn(
            "rounded-xl border bg-card p-3.5 shadow-soft animate-in fade-in-0 slide-in-from-top-1 sm:p-4",
            phase === "error" && "border-red-200 bg-red-50/40",
            phase === "success" && "border-emerald-200 bg-emerald-50/40",
          )}
        >
          <div className="flex items-center gap-3">
            <FileIcon filename={file.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-muted-foreground">
                <span className="tabular-nums">{formatBytes(file.size)}</span> · {getFileTypeLabel(file.name)}
                {file.type && <span className="hidden sm:inline"> · {file.type}</span>}
              </p>
            </div>
            {phase === "success" ? (
              <CheckCircle2 className="size-5 shrink-0 text-emerald-600 animate-in zoom-in-50" aria-label="Uploaded" />
            ) : (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={clear}
                aria-label={busy ? "Cancel upload" : "Remove selected file"}
                title={busy ? "Cancel upload" : "Remove"}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <X />
              </Button>
            )}
          </div>

          {(phase === "uploading" || phase === "success") && (
            <div className="mt-3.5 space-y-1.5" aria-live="polite">
              <Progress
                value={progress}
                aria-label="Upload progress"
                className={cn("h-1.5", phase === "success" && "[&>[data-slot=progress-indicator]]:bg-emerald-500")}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{phase === "success" ? "Uploaded" : progress >= 100 ? "Processing…" : "Uploading…"}</span>
                <span className="tabular-nums">{progress}%</span>
              </div>
            </div>
          )}

          {phase === "error" && error && (
            <p className="mt-3 flex items-start gap-2 text-xs font-medium text-red-700" role="alert">
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" /> {error}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {file && phase !== "uploading" && phase !== "success" && (
          <Button variant="outline" onClick={clear}>
            Clear
          </Button>
        )}
        {phase === "error" && file && !validate(file) ? (
          <Button onClick={() => void upload()} className="shadow-lift">
            <RotateCcw /> Retry upload
          </Button>
        ) : (
          <Button onClick={() => void upload()} disabled={phase !== "selected"} className="shadow-lift sm:min-w-36">
            {busy ? (
              <>
                <Spinner /> Uploading {progress}%
              </>
            ) : (
              <>
                <Upload /> Upload file
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
