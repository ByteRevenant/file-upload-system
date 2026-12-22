import { NavLink } from "react-router-dom";
import { FolderOpen, LayoutDashboard, LogOut, Upload } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { Spinner } from "@/components/common/Spinner";
import { StorageOverview } from "@/components/layout/StorageOverview";
import { UserAvatar, useLogout } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useFiles } from "@/hooks/useFiles";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/files", label: "My Files", icon: FolderOpen, showCount: true },
  { to: "/upload", label: "Upload Files", icon: Upload },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { displayName } = useAuth();
  const { files, isInitialLoading } = useFiles();
  const { logout, isLoggingOut } = useLogout();

  return (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="px-2">
        <Logo to="/dashboard" />
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">Workspace</p>
        {NAV.map(({ to, label, icon: Icon, showCount }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                isActive
                  ? "bg-white text-primary shadow-soft ring-1 ring-border"
                  : "text-sidebar-foreground/80 hover:bg-white/70 hover:text-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-primary" aria-hidden="true" />}
                <Icon
                  className={cn("size-[18px] transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")}
                  aria-hidden="true"
                />
                <span className="flex-1">{label}</span>
                {showCount && !isInitialLoading && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                      isActive ? "bg-accent text-primary" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {files.length}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <StorageOverview />

        <div className="flex items-center gap-3 rounded-xl border bg-card p-2.5 shadow-soft">
          <UserAvatar name={displayName} className="size-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{displayName}</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" /> Signed in
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void logout()}
            disabled={isLoggingOut}
            aria-label="Sign out"
            title="Sign out"
            className="text-muted-foreground hover:bg-red-50 hover:text-red-600"
          >
            {isLoggingOut ? <Spinner /> : <LogOut />}
          </Button>
        </div>
      </div>
    </div>
  );
}
