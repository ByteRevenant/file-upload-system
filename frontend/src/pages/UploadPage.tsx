import { Link } from "react-router-dom";
import { ArrowRight, FileCheck2, HardDriveUpload, ShieldCheck } from "lucide-react";
import { FileUpload } from "@/components/files/FileUpload";
import { FileIcon } from "@/components/files/FileIcon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFiles } from "@/hooks/useFiles";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatBytes } from "@/utils/format";

const TIPS = [
  { icon: HardDriveUpload, title: "Up to 50 MB", text: "Each upload can be any file type up to 50 MB." },
  { icon: ShieldCheck, title: "Private to you", text: "Only your account can list and download your files." },
  { icon: FileCheck2, title: "Original names kept", text: "Files download with the name you uploaded them with." },
];

export default function UploadPage() {
  usePageTitle("Upload Files");
  const { files, isInitialLoading } = useFiles();
  const latest = files.slice(0, 5); // backend returns newest first

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Upload files</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add files to your FileFlow library.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-label="Upload a file" className="rounded-xl border bg-card p-5 shadow-soft sm:p-6 lg:col-span-2">
          <FileUpload />
        </section>

        <div className="space-y-6">
          <section aria-labelledby="tips-heading" className="rounded-xl border bg-card p-5 shadow-soft">
            <h2 id="tips-heading" className="text-sm font-semibold">
              Good to know
            </h2>
            <ul className="mt-4 space-y-4">
              {TIPS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="latest-heading" className="rounded-xl border bg-card shadow-soft">
            <div className="flex items-center justify-between border-b px-5 py-3.5">
              <h2 id="latest-heading" className="text-sm font-semibold">
                Recently uploaded
              </h2>
              <Button asChild variant="ghost" size="xs" className="text-primary hover:text-primary">
                <Link to="/files">
                  View all <ArrowRight />
                </Link>
              </Button>
            </div>
            <ul className="divide-y">
              {isInitialLoading ? (
                Array.from({ length: 3 }, (_, i) => (
                  <li key={i} className="flex items-center gap-3 px-5 py-3">
                    <Skeleton className="size-9 rounded-lg" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </li>
                ))
              ) : latest.length === 0 ? (
                <li className="px-5 py-8 text-center text-sm text-muted-foreground">No uploads yet.</li>
              ) : (
                latest.map((f) => (
                  <li key={f.id} className="flex items-center gap-3 px-5 py-3 animate-in fade-in-0">
                    <FileIcon filename={f.originalFilename} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium" title={f.originalFilename}>
                        {f.originalFilename}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">{formatBytes(f.fileSize)}</p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
