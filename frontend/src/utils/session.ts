/**
 * The backend's login response doesn't include the username, and there's no profile endpoint.
 * We keep only a display name (never passwords, tokens or session ids) so the UI can greet the user
 * after a refresh. "Remember me" decides whether it survives closing the browser.
 */
const DISPLAY_NAME_KEY = "fileflow.displayName";
const REMEMBERED_ID_KEY = "fileflow.rememberedLogin";

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function toDisplayName(usernameOrEmail: string): string {
  const value = usernameOrEmail.trim();
  return value.includes("@") ? value.split("@")[0] : value;
}

export function saveDisplayName(name: string, remember: boolean) {
  safe(() => {
    clearDisplayName();
    (remember ? localStorage : sessionStorage).setItem(DISPLAY_NAME_KEY, name);
  }, undefined);
}

export function loadDisplayName(): string | null {
  return safe(() => sessionStorage.getItem(DISPLAY_NAME_KEY) ?? localStorage.getItem(DISPLAY_NAME_KEY), null);
}

export function clearDisplayName() {
  safe(() => {
    sessionStorage.removeItem(DISPLAY_NAME_KEY);
    localStorage.removeItem(DISPLAY_NAME_KEY);
  }, undefined);
}

/** Remember-me convenience: pre-fill the username/email field next time. */
export function saveRememberedLogin(identifier: string | null) {
  safe(() => {
    if (identifier) localStorage.setItem(REMEMBERED_ID_KEY, identifier);
    else localStorage.removeItem(REMEMBERED_ID_KEY);
  }, undefined);
}

export function loadRememberedLogin(): string | null {
  return safe(() => localStorage.getItem(REMEMBERED_ID_KEY), null);
}
