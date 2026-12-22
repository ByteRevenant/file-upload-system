import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { useAuth } from "@/hooks/useAuth";

/** Renders child routes only with a live backend session; otherwise sends the user to /login. */
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "checking") return <FullPageLoader label="Checking your session…" />;
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
