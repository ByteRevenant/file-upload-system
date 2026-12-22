import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DownloadButton } from "@/components/files/DownloadButton";
import { FileIcon } from "@/components/files/FileIcon";
import { cn } from "@/lib/utils";
import type { FileRecord } from "@/types/api";
import { getFileTypeLabel } from "@/utils/fileTypes";
import { formatBytes, formatDate, formatDateTime } from "@/utils/format";

interface FileTableProps {
  files: FileRecord[];
  isLoading?: boolean;
  skeletonRows?: number;
  onDownload: (file: FileRecord) => void;
  isDownloading: (id: number) => boolean;
  className?: string;
}

export function FileTable({ files, isLoading, skeletonRows = 5, onDownload, isDownloading, className }: FileTableProps) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-10 pl-5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Name</TableHead>
            <TableHead className="hidden h-10 text-xs font-medium tracking-wide text-muted-foreground uppercase sm:table-cell">Type</TableHead>
            <TableHead className="h-10 text-right text-xs font-medium tracking-wide text-muted-foreground uppercase sm:text-left">Size</TableHead>
            <TableHead className="hidden h-10 text-xs font-medium tracking-wide text-muted-foreground uppercase md:table-cell">Uploaded</TableHead>
            <TableHead className="h-10 w-16 pr-5 text-right text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-lg" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Skeleton className="h-5 w-12 rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="ml-auto h-4 w-14 sm:ml-0" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="pr-5">
                    <Skeleton className="ml-auto size-8 rounded-md" />
                  </TableCell>
                </TableRow>
              ))
            : files.map((file) => (
                <TableRow key={file.id} className="group transition-colors hover:bg-accent/40">
                  <TableCell className="max-w-0 py-3 pl-5 sm:max-w-none">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileIcon filename={file.originalFilename} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground sm:max-w-[22rem] lg:max-w-[28rem]" title={file.originalFilename}>
                          {file.originalFilename}
                        </p>
                        <p className="text-xs text-muted-foreground md:hidden">
                          <span className="sm:hidden">{getFileTypeLabel(file.originalFilename)} · </span>
                          {formatDate(file.uploadedAt) === "—" ? `#${file.id}` : formatDate(file.uploadedAt)}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground">
                      {getFileTypeLabel(file.originalFilename)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap text-muted-foreground tabular-nums sm:text-left">
                    {formatBytes(file.fileSize)}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell" title={formatDateTime(file.uploadedAt)}>
                    {formatDate(file.uploadedAt)}
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <DownloadButton file={file} onDownload={onDownload} isDownloading={isDownloading(file.id)} />
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
