import axios, { AxiosError } from "axios";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080").replace(/\/+$/, "");

/**
 * Single Axios instance for the whole app.
 * withCredentials is essential: the backend authenticates with an HttpSession
 * (JSESSIONID cookie), so every request must send and accept cookies.
 */
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30_000,
  headers: { Accept: "application/json" },
});

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/** AuthContext registers itself here so an expired session anywhere logs the user out of the UI. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

/** Requests whose 401 is an expected answer (bad credentials, the session probe) rather than an expired session. */
const SKIP_401_HANDLER = "X-Skip-Auth-Redirect";

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";
    const skip = error.config?.headers?.[SKIP_401_HANDLER] !== undefined || url.startsWith("/api/auth/");
    if (status === 401 && !skip) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export const skipAuthRedirect = { [SKIP_401_HANDLER]: "1" };
