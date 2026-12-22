import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import type { BackendDateTime } from "@/types/api";

const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  const value = bytes / 1024 ** i;
  const digits = i === 0 ? 0 : value >= 100 ? 0 : decimals;
  return `${value.toFixed(digits)} ${UNITS[i]}`;
}

/** Converts a Jackson LocalDateTime (ISO string or [y,M,d,h,m,s,nanos] array) into a Date. */
export function parseBackendDate(value: BackendDateTime | undefined): Date | null {
  if (value == null) return null;
  if (Array.isArray(value)) {
    const [y, mo = 1, d = 1, h = 0, mi = 0, s = 0, nanos = 0] = value;
    const date = new Date(y, mo - 1, d, h, mi, s, Math.floor(nanos / 1_000_000));
    return isValid(date) ? date : null;
  }
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

export function formatDate(value: BackendDateTime | undefined, pattern = "MMM d, yyyy"): string {
  const date = parseBackendDate(value);
  return date ? format(date, pattern) : "—";
}

export function formatDateTime(value: BackendDateTime | undefined): string {
  return formatDate(value, "MMM d, yyyy 'at' h:mm a");
}

export function formatRelative(value: BackendDateTime | undefined): string | null {
  const date = parseBackendDate(value);
  return date ? formatDistanceToNow(date, { addSuffix: true }) : null;
}

export function initials(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
