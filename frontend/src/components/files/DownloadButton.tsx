import { Download } from "lucide-react";
import { Spinner } from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { FileRecord } from "@/types/api";

interface DownloadButtonProps {
  file: FileRecord;
  onDownload: (file: FileRecord) => void;
  isDownloading: boolean;
  variant?: "icon" | "full";
  className?: string;
}

export function DownloadButton({ file, onDownload, isDownloading, variant = "icon", className }: DownloadButtonProps) {
  if (variant === "full") {
    return (
      <Button
        variant="outline"
        size="sm"
        className={cn("w-full", className)}
        onClick={() => onDownload(file)}
        disabled={isDownloading}
        aria-label={`Download ${file.originalFilename}`}
      >
        {isDownloading ? <Spinner /> : <Download />}
        {isDownloading ? "Downloading…" : "Download"}
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn("text-muted-foreground hover:bg-accent hover:text-primary", className)}
          onClick={() => onDownload(file)}
          disabled={isDownloading}
          aria-label={`Download ${file.originalFilename}`}
        >
          {isDownloading ? <Spinner /> : <Download />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Download</TooltipContent>
    </Tooltip>
  );
}
