import axios from "axios";

const STATUS_MESSAGES: Record<number, string> = {
  400: "The request was not valid. Please check the details and try again.",
  401: "Your session has expired. Please log in again.",
  403: "You do not have permission to do this.",
  404: "The requested item was not found.",
  409: "This action conflicts with existing data.",
  413: "The file is too large. Please choose a smaller file.",
  415: "This file type is not supported.",
  422: "Some details are not valid. Please check and try again.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on the server. Please try again.",
  502: "The server could not complete the request. Please try again.",
  503: "The service is not available right now. Please try again later.",
};

/** Picks a readable message out of whatever the backend sent back. */
function messageFromData(data: unknown): string | undefined {
  if (!data) return undefined;

  if (typeof data === "string") {
    const text = data.trim();
    // Ignore HTML error pages and generic status words like "OK" / "Bad Request".
    if (!text || text.startsWith("<") || text.length > 300 || /^(ok|error|bad request)$/i.test(text)) return undefined;
    try {
      return messageFromData(JSON.parse(text));
    } catch {
      return text;
    }
  }

  if (typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const key of ["message", "error", "detail"]) {
      const value = d[key];
      if (typeof value === "string" && value.trim() && !/^(ok|error)$/i.test(value.trim())) return value.trim();
      if (value && typeof value === "object") {
        const nested = messageFromData(value);
        if (nested) return nested;
      }
    }
    // Validation errors, e.g. { errors: [{ message: "..." }] } or { errors: { name: ["..."] } }
    const errors = d["errors"] ?? d["issues"];
    if (Array.isArray(errors) && errors.length) {
      const first = errors[0];
      if (typeof first === "string") return first;
      if (first && typeof first === "object" && typeof (first as Record<string, unknown>)["message"] === "string") {
        return (first as Record<string, string>)["message"];
      }
    }
    if (errors && typeof errors === "object" && !Array.isArray(errors)) {
      const firstValue = Object.values(errors as Record<string, unknown>)[0];
      if (typeof firstValue === "string") return firstValue;
      if (Array.isArray(firstValue) && typeof firstValue[0] === "string") return firstValue[0];
    }
  }

  return undefined;
}

/**
 * Extracts a clear error message from API responses or runtime errors.
 * @param error - Unknown error object from catch block
 * @param fallbackMessage - Default message if no specific error is found
 */
export function getErrorMessage(error: unknown, fallbackMessage = "An unexpected error occurred. Please try again."): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ERR_CANCELED") return "The request was cancelled.";

    // No response at all: server down, CORS, or no internet.
    if (!error.response) {
      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        return "The request took too long. Please check your connection and try again.";
      }
      return "Cannot reach the server. Please check your internet connection and try again.";
    }

    // Backend se bheja hua exact custom message pick karta hai
    const fromBackend = messageFromData(error.response.data);
    if (fromBackend) return fromBackend;

    return STATUS_MESSAGES[error.response.status] ?? fallbackMessage;
  }

  if (error instanceof Error) {
    return error.message || fallbackMessage;
  }

  if (typeof error === "string") {
    return error.trim() || fallbackMessage;
  }

  return fallbackMessage;
}