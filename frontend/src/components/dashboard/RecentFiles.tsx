import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FolderOpen, SearchX } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { FileTable } from "@/components/files/FileTable";
import { FileTypeSelect } from "@/components/files/FileTypeSelect";
import { SearchInput } from "@/components/files/SearchInput";
import { Button } from "@/components/ui/button";
import { useDownload } from "@/hooks/useDownload";
import { useFileFilters } from "@/hooks/useFileFilters";
import type { FileRecord } from "@/types/api";
import type { FileCategory } from "@/types/files";
import { getFileCategory } from "@/utils/fileTypes";

const LIMIT = 8;

export function RecentFiles({ files, isLoading }: { files: FileRecord[]; isLoading: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FileCategory | "all">("all");
  const { download, isDownloading } = useDownload();
  const filtered = useFileFilters(files, { query, category, sortKey: "date", sortDirection: "desc" });
  const visible = filtered.slice(0, LIMIT);
  const available = [...new Set(files.map((f) => getFileCategory(f.originalFilename)))];
  const isFiltering = query.trim() !== "" || category !== "all";

  return (
    <section aria-labelledby="recent-heading" className="rounded-xl border bg-card shadow-soft">
      <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="recent-heading" className="font-semibold">
            Recent files
          </h2>
          <p className="text-xs text-muted-foreground">Your latest uploads</p>
        </div>
        {files.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchInput value={query} onChange={setQuery} placeholder="Search recent…" label="Search recent files" className="sm:w-52" />
            <FileTypeSelect value={category} onChange={setCategory} available={available} className="sm:w-36" />
          </div>
        )}
      </div>

      {isLoading ? (
        <FileTable files={[]} isLoading skeletonRows={5} onDownload={download} isDownloading={isDownloading} />
      ) : files.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files yet"
          description="Files you upload will show up here. Drop your first file in the uploader to get started."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching files"
          description="Try a different name or file type."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <FileTable files={visible} onDownload={download} isDownloading={isDownloading} />
          <div className="flex items-center justify-between border-t px-5 py-3 text-xs text-muted-foreground">
            <span>
              Showing {visible.length} of {isFiltering ? `${filtered.length} matching` : files.length}
            </span>
            <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary">
              <Link to="/files">
                View all files <ArrowRight />
              </Link>
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
