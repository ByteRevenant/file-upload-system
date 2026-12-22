import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Bell, BellOff, Menu, Search, X } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/hooks/useAuth";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function Header({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { displayName } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const onFilesPage = location.pathname === "/files";
  const [query, setQuery] = useState(() => (onFilesPage ? params.get("q") ?? "" : ""));
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the box in sync when navigating to/away from /files.
  useEffect(() => {
    setQuery(onFilesPage ? params.get("q") ?? "" : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onFilesPage]);

  // "/" focuses search, like many SaaS apps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) && !target.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const updateQuery = (value: string) => {
    setQuery(value);
    if (onFilesPage) {
      const next = new URLSearchParams(params);
      if (value) next.set("q", value);
      else next.delete("q");
      setParams(next, { replace: true });
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!onFilesPage) navigate(query.trim() ? `/files?q=${encodeURIComponent(query.trim())}` : "/files");
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open navigation menu">
          <Menu className="size-5" />
        </Button>

        <div className="hidden min-w-0 md:block">
          <p className="text-xs text-muted-foreground">{greeting()}</p>
          <p className="truncate text-sm font-semibold">Welcome back, {displayName}</p>
        </div>

        <form role="search" onSubmit={onSubmit} className="ml-auto w-full max-w-md md:ml-8">
          <label htmlFor="global-search" className="sr-only">
            Search files
          </label>
          <div className="group relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <input
              ref={inputRef}
              id="global-search"
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Search your files…"
              autoComplete="off"
              className="h-10 w-full rounded-lg border border-transparent bg-muted/70 pr-16 pl-9 text-sm transition-all outline-none placeholder:text-muted-foreground hover:bg-muted focus:border-ring focus:bg-background focus:ring-[3px] focus:ring-ring/20 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => updateQuery("")}
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border bg-background px-1.5 text-[11px] font-medium text-muted-foreground sm:block">
                /
              </kbd>
            )}
          </div>
        </form>

        <div className="flex items-center gap-1 sm:gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Notifications" className="text-muted-foreground">
                <Bell className="size-[18px]" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 p-0">
              <div className="border-b px-4 py-3">
                <p className="text-sm font-semibold">Notifications</p>
              </div>
              <div className="flex flex-col items-center px-4 py-8 text-center">
                <BellOff className="size-6 text-muted-foreground/60" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium">You&apos;re all caught up</p>
                <p className="mt-0.5 text-xs text-muted-foreground">There are no notifications to show.</p>
              </div>
            </PopoverContent>
          </Popover>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
