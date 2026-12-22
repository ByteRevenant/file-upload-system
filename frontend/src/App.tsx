import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PublicRoute } from "@/components/layout/PublicRoute";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";

const LoginPage = lazy(() => import("@/pages/LoginPage"));
const SignupPage = lazy(() => import("@/pages/SignupPage"));
const VerifyEmailPage = lazy(() => import("@/pages/VerifyEmailPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/ResetPasswordPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const FilesPage = lazy(() => import("@/pages/FilesPage"));
const UploadPage = lazy(() => import("@/pages/UploadPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function RootRedirect() {
  const { status } = useAuth();
  if (status === "checking") return <FullPageLoader />;
  return <Navigate to={status === "authenticated" ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <ErrorBoundary fullPage>
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider delayDuration={300}>
            <Suspense fallback={<FullPageLoader />}>
              <Routes>
                <Route path="/" element={<RootRedirect />} />

                {/* Only for signed-out users */}
                <Route element={<PublicRoute />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                </Route>

                {/* Available regardless of session (links arrive by email) */}
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Requires a live backend session */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/files" element={<FilesPage />} />
                    <Route path="/upload" element={<UploadPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </TooltipProvider>
          <Toaster position="bottom-right" richColors closeButton toastOptions={{ className: "font-sans" }} />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
