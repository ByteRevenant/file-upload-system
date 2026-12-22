import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Page not found");
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-background to-accent/40 px-6 text-center">
      <Logo className="mb-12" />
      <div className="mb-5 flex size-14 items-center justify-center rounded-2xl border bg-card text-primary shadow-soft">
        <Compass className="size-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Button asChild className="mt-8">
        <Link to={isAuthenticated ? "/dashboard" : "/login"}>{isAuthenticated ? "Back to dashboard" : "Go to sign in"}</Link>
      </Button>
    </div>
  );
}
