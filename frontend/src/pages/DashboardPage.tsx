import { Link } from "react-router-dom";
import { AlertCircle, FolderOpen, RotateCcw } from "lucide-react";
import { FileTypeBreakdown } from "@/components/dashboard/FileTypeBreakdown";
import { RecentFiles } from "@/components/dashboard/RecentFiles";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { FileUpload } from "@/components/files/FileUpload";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useFiles } from "@/hooks/useFiles";
import { useFileStats } from "@/hooks/useFileStats";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function DashboardPage() {
  usePageTitle("Dashboard");
  const { displayName } = useAuth();
  const { files, isInitialLoading, error, refresh, isLoading } = useFiles();
  const stats = useFileStats(files);

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="md:hidden">Welcome back, {displayName}. </span>Here&apos;s an overview of your files.
          </p>
        </div>
        <Button asChild variant="outline" className="bg-card">
          <Link to="/files">
            <FolderOpen /> Browse all files
          </Link>
        </Button>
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

      <StatsGrid stats={stats} isLoading={isInitialLoading} />

      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-labelledby="quick-upload-heading" className="rounded-xl border bg-card shadow-soft lg:col-span-3">
          <div className="border-b px-5 py-4">
            <h2 id="quick-upload-heading" className="font-semibold">
              Quick upload
            </h2>
            <p className="text-xs text-muted-foreground">Add a file to your library — it appears below once uploaded.</p>
          </div>
          <div className="p-5">
            <FileUpload compact />
          </div>
        </section>
        <div className="lg:col-span-2">
          <FileTypeBreakdown stats={stats} isLoading={isInitialLoading} />
        </div>
      </div>

      <RecentFiles files={files} isLoading={isInitialLoading} />
    </div>
  );
}
