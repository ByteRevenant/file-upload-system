import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { AuthContext, type AuthContextValue, type AuthStatus } from "@/context/auth-context";
import { setUnauthorizedHandler } from "@/services/api";
import { authService } from "@/services/authService";
import { fileService } from "@/services/fileService";
import type { LoginRequest } from "@/types/api";
import {
  clearDisplayName,
  loadDisplayName,
  saveDisplayName,
  saveRememberedLogin,
  toDisplayName,
} from "@/utils/session";

/**
 * Frontend view of the backend HttpSession. The JSESSIONID cookie itself is HttpOnly-managed by the
 * browser; we never read or store it. "Authenticated" simply means the last request didn't get a 401.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [displayName, setDisplayName] = useState<string>(() => loadDisplayName() ?? "");
  const statusRef = useRef(status);
  statusRef.current = status;

  const markSignedOut = useCallback(() => {
    clearDisplayName();
    setDisplayName("");
    setStatus("unauthenticated");
  }, []);

  const recheckSession = useCallback(async () => {
    try {
      await fileService.probeSession();
      setStatus("authenticated");
      return true;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        markSignedOut();
      } else {
        // Backend unreachable or erroring: we can't prove a session, so treat as signed out
        // but keep the stored display name in case the session is still valid server-side.
        setStatus("unauthenticated");
      }
      return false;
    }
  }, [markSignedOut]);

  // Verify the session on first load / page refresh.
  useEffect(() => {
    void recheckSession();
  }, [recheckSession]);

  // Any 401 from a protected endpoint means the server-side session is gone.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (statusRef.current === "authenticated") {
        toast.error("Your session has expired. Please sign in again.", { id: "session-expired" });
      }
      markSignedOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [markSignedOut]);

  const login = useCallback(async (credentials: LoginRequest, options?: { remember?: boolean }) => {
    const remember = options?.remember ?? false;
    await authService.login(credentials);
    const name = toDisplayName(credentials.usernameOrEmail);
    saveDisplayName(name, remember);
    saveRememberedLogin(remember ? credentials.usernameOrEmail.trim() : null);
    setDisplayName(name);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      markSignedOut();
    }
  }, [markSignedOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      isAuthenticated: status === "authenticated",
      displayName: displayName || "there",
      login,
      logout,
      recheckSession,
    }),
    [status, displayName, login, logout, recheckSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
