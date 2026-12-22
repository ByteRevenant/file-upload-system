import { createContext } from "react";
import type { LoginRequest } from "@/types/api";

export type AuthStatus = "checking" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  /** Best-effort display name (the backend exposes no profile endpoint). */
  displayName: string;
  login: (credentials: LoginRequest, options?: { remember?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-checks the session against GET /api/files. */
  recheckSession: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
