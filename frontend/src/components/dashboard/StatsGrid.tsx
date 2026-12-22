import { Clock3, Files, HardDrive, Shapes } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import type { FileStats } from "@/hooks/useFileStats";
import { FILE_TYPE_META } from "@/utils/fileTypes";
import { formatBytes } from "@/utils/format";

export function StatsGrid({ stats, isLoading }: { stats: FileStats; isLoading: boolean }) {
  const topType = stats.categories[0];
  const avg = stats.totalFiles ? stats.totalBytes / stats.totalFiles : 0;

  return (
    <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total files"
        value={stats.totalFiles.toLocaleString()}
        hint={stats.totalFiles ? `Largest: ${formatBytes(stats.largest?.fileSize)}` : "Nothing uploaded yet"}
        icon={Files}
        tone="bg-indigo-50 text-indigo-600 ring-indigo-100"
        isLoading={isLoading}
      />
      <StatCard
        label="Storage used"
        value={formatBytes(stats.totalBytes)}
        hint={stats.totalFiles ? `Avg. ${formatBytes(avg)} per file` : "No storage used"}
        icon={HardDrive}
        tone="bg-violet-50 text-violet-600 ring-violet-100"
        isLoading={isLoading}
      />
      <StatCard
        label="Recent uploads"
        value={stats.recentCount ?? "—"}
        hint={stats.recentCount === null ? "Upload dates aren't available" : "In the last 7 days"}
        icon={Clock3}
        tone="bg-sky-50 text-sky-600 ring-sky-100"
        isLoading={isLoading}
      />
      <StatCard
        label="File types"
        value={stats.categories.length}
        hint={topType ? `Mostly ${FILE_TYPE_META[topType.category].label.toLowerCase()}` : "No files yet"}
        icon={Shapes}
        tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
        isLoading={isLoading}
      />
    </div>
  );
}
