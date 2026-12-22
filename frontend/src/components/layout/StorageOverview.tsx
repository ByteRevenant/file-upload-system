import { HardDrive } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useFiles } from "@/hooks/useFiles";
import { useFileStats } from "@/hooks/useFileStats";
import { FILE_TYPE_META } from "@/utils/fileTypes";
import { formatBytes } from "@/utils/format";

const BAR_COLORS: Record<string, string> = {
  image: "bg-pink-400",
  video: "bg-purple-400",
  audio: "bg-amber-400",
  pdf: "bg-red-400",
  document: "bg-blue-400",
  spreadsheet: "bg-emerald-400",
  presentation: "bg-orange-400",
  archive: "bg-yellow-400",
  code: "bg-sky-400",
  text: "bg-slate-400",
  other: "bg-zinc-300",
};

/**
 * Usage breakdown by type — relative to the user's own total, because the backend has no quota API.
 */
export function StorageOverview() {
  const { files, isInitialLoading } = useFiles();
  const stats = useFileStats(files);
  const top = stats.categories.filter((c) => c.bytes > 0).slice(0, 4);

  return (
    <section aria-labelledby="storage-heading" className="rounded-xl border bg-card p-4 shadow-soft">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-primary">
          <HardDrive className="size-3.5" aria-hidden="true" />
        </span>
        <h2 id="storage-heading" className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Storage
        </h2>
      </div>
      {isInitialLoading ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-1.5 w-full" />
        </div>
      ) : (
        <>
          <p className="mt-3 text-lg font-semibold tracking-tight">{formatBytes(stats.totalBytes)}</p>
          <p className="text-xs text-muted-foreground">
            used across {stats.totalFiles} {stats.totalFiles === 1 ? "file" : "files"}
          </p>
          {top.length > 0 && (
            <>
              <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                {top.map((c) => (
                  <span
                    key={c.category}
                    className={BAR_COLORS[c.category]}
                    style={{ width: `${Math.max(4, (c.bytes / stats.totalBytes) * 100)}%` }}
                  />
                ))}
              </div>
              <ul className="mt-3 space-y-1">
                {top.map((c) => (
                  <li key={c.category} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className={`size-1.5 rounded-full ${BAR_COLORS[c.category]}`} aria-hidden="true" />
                      {FILE_TYPE_META[c.category].label}
                    </span>
                    <span className="font-medium tabular-nums">{formatBytes(c.bytes)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
