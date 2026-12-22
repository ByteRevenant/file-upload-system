import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, FolderOpen, LogOut, Upload } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { initials } from "@/utils/format";

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const run = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("You've been signed out.");
    } catch {
      // Local state is already cleared by logout(); the server session will expire on its own.
      toast.message("Signed out on this device.");
    } finally {
      setIsLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };
  return { logout: run, isLoggingOut };
}

export function UserMenu() {
  const { displayName } = useAuth();
  const navigate = useNavigate();
  const { logout, isLoggingOut } = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:pr-2"
        aria-label="Open account menu"
      >
        <UserAvatar name={displayName} className="size-8" />
        <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex items-center gap-3 py-2">
          <UserAvatar name={displayName} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{displayName}</p>
            <p className="text-xs font-normal text-muted-foreground">Signed in</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/files")}>
          <FolderOpen /> My files
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/upload")}>
          <Upload /> Upload files
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={isLoggingOut} onSelect={() => void logout()}>
          <LogOut /> {isLoggingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
