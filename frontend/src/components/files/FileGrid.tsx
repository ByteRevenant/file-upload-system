import { FileCard, FileCardSkeleton } from "@/components/files/FileCard";
import type { FileRecord } from "@/types/api";

interface FileGridProps {
  files: FileRecord[];
  isLoading?: boolean;
  onDownload: (file: FileRecord) => void;
  isDownloading: (id: number) => boolean;
}

export function FileGrid({ files, isLoading, onDownload, isDownloading }: FileGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:p-5">
      {isLoading
        ? Array.from({ length: 8 }, (_, i) => <FileCardSkeleton key={i} />)
        : files.map((file) => (
            <FileCard key={file.id} file={file} onDownload={onDownload} isDownloading={isDownloading(file.id)} />
          ))}
    </div>
  );
}
