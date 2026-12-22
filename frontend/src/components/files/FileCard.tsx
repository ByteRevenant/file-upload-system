import { Skeleton } from "@/components/ui/skeleton";
import { DownloadButton } from "@/components/files/DownloadButton";
import { FileIcon } from "@/components/files/FileIcon";
import type { FileRecord } from "@/types/api";
import { getFileTypeLabel } from "@/utils/fileTypes";
import { formatBytes, formatDate, formatDateTime } from "@/utils/format";

interface FileCardProps {
  file: FileRecord;
  onDownload: (file: FileRecord) => void;
  isDownloading: boolean;
}

export function FileCard({ file, onDownload, isDownloading }: FileCardProps) {
  const date = formatDate(file.uploadedAt);
  return (
    <article className="group relative flex flex-col rounded-xl border bg-card p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift">
      <div className="flex items-start justify-between gap-2">
        <FileIcon filename={file.originalFilename} size="lg" className="transition-transform duration-200 group-hover:scale-105" />
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground">
          {getFileTypeLabel(file.originalFilename)}
        </span>
      </div>
      <h3 className="mt-4 line-clamp-2 text-sm font-medium break-all text-foreground" title={file.originalFilename}>
        {file.originalFilename}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground" title={date === "—" ? undefined : formatDateTime(file.uploadedAt)}>
        <span className="tabular-nums">{formatBytes(file.fileSize)}</span>
        {date !== "—" && <> · {date}</>}
      </p>
      <div className="mt-auto pt-4">
        <DownloadButton file={file} onDownload={onDownload} isDownloading={isDownloading} variant="full" />
      </div>
    </article>
  );
}

export function FileCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border bg-card p-4 shadow-soft">
      <div className="flex justify-between">
        <Skeleton className="size-14 rounded-2xl" />
        <Skeleton className="h-4 w-8" />
      </div>
      <Skeleton className="mt-4 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/3" />
      <Skeleton className="mt-5 h-8 w-full" />
    </div>
  );
}
