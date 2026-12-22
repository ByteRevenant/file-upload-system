import { isAxiosError } from "axios";
import type { ApiResponse } from "@/types/api";

export interface ParsedApiError {
  status: number | null;
  message: string;
  /** Field-level messages parsed from the backend's "field: message, field: message" validation format. */
  fieldErrors: Record<string, string>;
  isNetworkError: boolean;
}

const FALLBACK_BY_STATUS: Record<number, string> = {
  400: "Some of the information you entered isn't valid.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That already exists.",
  413: "That file is too large. The maximum size is 50 MB.",
  500: "Something went wrong on our side. Please try again.",
};

function isApiResponse(value: unknown): value is ApiResponse {
  return typeof value === "object" && value !== null && "message" in value && typeof (value as ApiResponse).message === "string";
}

/** The backend joins validation failures as "field: msg, field: msg". */
function parseFieldErrors(message: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of message.split(/,\s*(?=\w+:)/)) {
    const match = /^(\w+):\s*(.+)$/.exec(part.trim());
    if (match) result[match[1]] = match[2];
  }
  return result;
}

export function parseApiError(error: unknown): ParsedApiError {
  if (isAxiosError(error)) {
    if (error.code === "ERR_CANCELED") {
      return { status: null, message: "Request cancelled.", fieldErrors: {}, isNetworkError: false };
    }
    if (!error.response) {
      const timedOut = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      return {
        status: null,
        message: timedOut
          ? "The server took too long to respond. Please try again."
          : "Can't reach the server. Check that the backend is running and try again.",
        fieldErrors: {},
        isNetworkError: true,
      };
    }
    const status = error.response.status;
    const body = error.response.data;
    let message = isApiResponse(body) && body.message.trim() ? body.message.trim() : "";

    // Generic 500s from the backend expose Java exception text; don't show that to users.
    if (status >= 500) message = FALLBACK_BY_STATUS[500];
    if (status === 413) message = FALLBACK_BY_STATUS[413];

    return {
      status,
      message: message || FALLBACK_BY_STATUS[status] || `Request failed (${status}).`,
      fieldErrors: status === 400 && message ? parseFieldErrors(message) : {},
      isNetworkError: false,
    };
  }
  if (error instanceof Error) {
    return { status: null, message: error.message, fieldErrors: {}, isNetworkError: false };
  }
  return { status: null, message: "Something unexpected happened.", fieldErrors: {}, isNetworkError: false };
}

export function getErrorMessage(error: unknown): string {
  return parseApiError(error).message;
}
