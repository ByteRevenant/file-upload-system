import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { useAuth } from "@/hooks/useAuth";

/** For login/signup: signed-in users are sent to where they were heading, or the dashboard. */
export function PublicRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "checking") return <FullPageLoader />;
  if (status === "authenticated") {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from && from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard"} replace />;
  }
  return <Outlet />;
}
