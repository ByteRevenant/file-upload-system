import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowDownWideNarrow, ArrowUpNarrowWide, FolderOpen, LayoutGrid, List, RotateCcw, SearchX, Upload } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { FileGrid } from "@/components/files/FileGrid";
import { FileTable } from "@/components/files/FileTable";
import { FileTypeSelect } from "@/components/files/FileTypeSelect";
import { SearchInput } from "@/components/files/SearchInput";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDownload } from "@/hooks/useDownload";
import { useFileFilters } from "@/hooks/useFileFilters";
import { useFiles } from "@/hooks/useFiles";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { FileCategory, SortDirection, SortKey, ViewMode } from "@/types/files";
import { FILE_CATEGORIES, getFileCategory } from "@/utils/fileTypes";
import { formatBytes } from "@/utils/format";

const SORT_LABELS: Record<SortKey, string> = { date: "Upload date", name: "Name", size: "Size" };
const VIEW_KEY = "fileflow.view";

function readView(): ViewMode {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

/** All filter state lives in the URL so it survives refreshes and can be shared/bookmarked. */
export default function FilesPage() {
  usePageTitle("My Files");
  const { files, isInitialLoading, isLoading, error, refresh } = useFiles();
  const { download, isDownloading } = useDownload();
  const [params, setParams] = useSearchParams();

  const query = params.get("q") ?? "";
  const typeParam = params.get("type") as FileCategory | null;
  const category: FileCategory | "all" = typeParam && FILE_CATEGORIES.includes(typeParam) ? typeParam : "all";
  const sortKey: SortKey = (["date", "name", "size"] as const).find((k) => k === params.get("sort")) ?? "date";
  const sortDirection: SortDirection = params.get("dir") === "asc" ? "asc" : params.get("dir") === "desc" ? "desc" : sortKey === "name" ? "asc" : "desc";
  const view: ViewMode = (params.get("view") as ViewMode | null) ?? readView();

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const setView = (v: ViewMode) => {
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* ignore */
    }
    update({ view: v });
  };

  const filtered = useFileFilters(files, { query, category, sortKey, sortDirection });
  const available = useMemo(() => [...new Set(files.map((f) => getFileCategory(f.originalFilename)))], [files]);
  const filteredBytes = useMemo(() => filtered.reduce((sum, f) => sum + (Number(f.fileSize) || 0), 0), [filtered]);
  const isFiltering = query.trim() !== "" || category !== "all";
  const clearFilters = () => update({ q: null, type: null });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Files</h1>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {isInitialLoading
              ? "Loading your files…"
              : isFiltering
                ? `${filtered.length} of ${files.length} files match · ${formatBytes(filteredBytes)}`
                : `${files.length} ${files.length === 1 ? "file" : "files"} · ${formatBytes(filteredBytes)}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" className="bg-card" onClick={() => void refresh()} disabled={isLoading} aria-label="Refresh file list">
                <RotateCcw className={isLoading ? "animate-spin [animation-direction:reverse]" : undefined} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
          <Button asChild className="shadow-lift">
            <Link to="/upload">
              <Upload /> Upload
            </Link>
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <p className="flex-1">Couldn&apos;t load your files. {error}</p>
          <Button size="sm" variant="outline" className="bg-white" onClick={() => void refresh()} disabled={isLoading}>
            <RotateCcw /> Retry
          </Button>
        </div>
      )}

      <div className="rounded-xl border bg-card shadow-soft">
        {/* Toolbar */}
        <div className="flex flex-col gap-2 border-b p-3 sm:p-4 lg:flex-row lg:items-center">
          <SearchInput value={query} onChange={(v) => update({ q: v })} className="lg:w-72" id="files-search" />
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <FileTypeSelect value={category} onChange={(v) => update({ type: v === "all" ? null : v })} available={available} className="flex-1 sm:flex-none" />
            <div className="flex flex-1 items-center gap-1 sm:flex-none">
              <Select value={sortKey} onValueChange={(v) => update({ sort: v === "date" ? null : v, dir: null })}>
                <SelectTrigger className="h-9 w-full bg-card sm:w-48" aria-label="Sort by">
                  <span className="text-muted-foreground">Sort:</span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {SORT_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="shrink-0 bg-card"
                    onClick={() => update({ dir: sortDirection === "asc" ? "desc" : "asc" })}
                    aria-label={sortDirection === "asc" ? "Sorted ascending. Switch to descending" : "Sorted descending. Switch to ascending"}
                  >
                    {sortDirection === "asc" ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{sortDirection === "asc" ? "Ascending" : "Descending"}</TooltipContent>
              </Tooltip>
            </div>
            <ToggleGroup
              type="single"
              variant="outline"
              value={view}
              onValueChange={(v) => v && setView(v as ViewMode)}
              aria-label="View mode"
              className="ml-auto"
            >
              <ToggleGroupItem value="list" aria-label="List view" className="data-[state=on]:bg-accent data-[state=on]:text-primary">
                <List />
              </ToggleGroupItem>
              <ToggleGroupItem value="grid" aria-label="Grid view" className="data-[state=on]:bg-accent data-[state=on]:text-primary">
                <LayoutGrid />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {/* Content */}
        {isInitialLoading ? (
          view === "grid" ? (
            <FileGrid files={[]} isLoading onDownload={download} isDownloading={isDownloading} />
          ) : (
            <FileTable files={[]} isLoading skeletonRows={8} onDownload={download} isDownloading={isDownloading} />
          )
        ) : files.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="Your library is empty"
            description="Upload your first file and it will appear here, ready to download from anywhere."
            action={
              <Button asChild className="shadow-lift">
                <Link to="/upload">
                  <Upload /> Upload a file
                </Link>
              </Button>
            }
            className="py-20"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No files match your filters"
            description={query ? <>Nothing found for &ldquo;{query}&rdquo;. Try another name or clear the filters.</> : "Try a different file type."}
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
            className="py-20"
          />
        ) : view === "grid" ? (
          <FileGrid files={filtered} onDownload={download} isDownloading={isDownloading} />
        ) : (
          <FileTable files={filtered} onDownload={download} isDownloading={isDownloading} />
        )}
      </div>
    </div>
  );
}
