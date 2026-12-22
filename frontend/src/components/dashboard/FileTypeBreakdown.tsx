import { PieChart } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import type { FileStats } from "@/hooks/useFileStats";
import { cn } from "@/lib/utils";
import { FILE_TYPE_META } from "@/utils/fileTypes";
import { formatBytes } from "@/utils/format";

/** Share of the user's own storage per type (no quota exists, so percentages are of total used). */
export function FileTypeBreakdown({ stats, isLoading }: { stats: FileStats; isLoading: boolean }) {
  return (
    <section aria-labelledby="types-heading" className="rounded-xl border bg-card shadow-soft">
      <div className="border-b px-5 py-4">
        <h2 id="types-heading" className="font-semibold">
          File types
        </h2>
        <p className="text-xs text-muted-foreground">Share of your storage by type</p>
      </div>
      {isLoading ? (
        <div className="space-y-4 p-5">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-1.5 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : stats.categories.length === 0 ? (
        <EmptyState icon={PieChart} title="No data yet" description="Upload files to see how your storage breaks down." className="py-10" />
      ) : (
        <ul className="space-y-4 p-5">
          {stats.categories.slice(0, 6).map(({ category, count, bytes }) => {
            const meta = FILE_TYPE_META[category];
            const Icon = meta.icon;
            const pct = stats.totalBytes ? (bytes / stats.totalBytes) * 100 : 0;
            return (
              <li key={category} className="flex items-center gap-3">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset", meta.tone)} aria-hidden="true">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium">{meta.label}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {count} · {formatBytes(bytes)}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${meta.label}: ${Math.round(pct)}% of storage used`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-[width] duration-700 ease-out"
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
