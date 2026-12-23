/** Private administration requests deliberately use the browser-visible same origin. */
const BASE = "/api/v1";
export const SESSION_EXPIRED_EVENT = "prasa:admin-session-expired";

export type Row = Record<string, unknown>;
export type Profile = { id: string; fullName: string; email: string; role: string; permissions: string[] };
export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
type Envelope = { success: true; data?: unknown; meta?: PageMeta; message?: string };

export function isRow(value: unknown): value is Row {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export class AdminApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code = "") {
    super(message);
    this.name = "AdminApiError";
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof AdminApiError ? error.message : "The request could not be completed. Try again.";
}

export function pathId(id: string): string {
  return encodeURIComponent(id);
}

export function queryPath(path: string, params: Record<string, string | number | boolean | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.size ? `${path}?${query}` : path;
}

async function request(path: string, init: RequestInit = {}): Promise<Envelope> {
  if (!/^\/(auth|admin|media|project-categories|blog-categories|blog-tags)(\/|\?|$)/.test(path) ||
      path.includes("\\") || path.split("?")[0].split("/").some((part) => part === ".." || part === ".")) {
    throw new AdminApiError("Invalid administration API path.", 0);
  }
  const controller = new AbortController();
  const forward = () => controller.abort();
  if (init.signal?.aborted) controller.abort();
  else init.signal?.addEventListener("abort", forward, { once: true });
  const timer = setTimeout(forward, 30_000);
  try {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (typeof init.body === "string") headers.set("Content-Type", "application/json");
    const response = await fetch(`${BASE}${path}`, {
      ...init, headers, signal: controller.signal, credentials: "same-origin",
      cache: "no-store", redirect: "error", referrerPolicy: "no-referrer",
    });
    if (response.status === 401 && (path.startsWith("/admin/") || ["/auth/logout", "/auth/change-password"].includes(path))) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    if (response.status === 204) return { success: true };
    const json: unknown = response.headers.get("content-type")?.includes("application/json")
      ? await response.json() : null;
    if (!response.ok || !isRow(json) || json.success !== true) {
      const error = isRow(json) && isRow(json.error) ? json.error : {};
      const code = typeof error.code === "string" ? error.code : "";
      const fallback: Record<number, string> = {
        400: "Check the submitted fields.", 401: "Sign in again to continue.",
        403: "You do not have permission, or the request could not be verified.",
        404: "This record was not found.", 409: "The record conflicts with another change. Refresh and try again.",
        413: "The upload is too large.", 415: "This file format is not supported.",
        429: "Too many requests. Wait before trying again.", 503: "The service is temporarily unavailable.",
      };
      // The API deliberately exposes validation/conflict messages; never surface a 5xx error payload.
      const message = response.status >= 400 && response.status < 500 && response.status !== 401 &&
        typeof error.message === "string" && error.message.length <= 300
          ? error.message : fallback[response.status] ?? "The service could not complete the request.";
      throw new AdminApiError(message, response.status, code);
    }
    return json as Envelope;
  } catch (error) {
    if (error instanceof AdminApiError) throw error;
    throw new AdminApiError("Unable to reach the backend. Check that the API is running and try again.", 0);
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", forward);
  }
}

export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const result = await request(path, { signal });
  return result.data as T;
}

export async function list(path: string, signal?: AbortSignal): Promise<{ rows: Row[]; meta?: PageMeta }> {
  const result = await request(path, { signal });
  const data = isRow(result.data) && Array.isArray(result.data.data) ? result.data.data : result.data;
  if (!Array.isArray(data) || !data.every(isRow)) throw new AdminApiError("Unexpected list response.", 0);
  return { rows: data, meta: result.meta };
}

export async function mutate<T = unknown>(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown): Promise<T> {
  // Obtain a fresh session-bound token for each write. Never persist CSRF or session tokens.
  const csrf = await get<{ token: string }>("/auth/csrf-token");
  if (typeof csrf?.token !== "string") throw new AdminApiError("Unable to verify this request.", 0);
  const result = await request(path, {
    method, headers: { "X-CSRF-Token": csrf.token },
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });
  return result.data as T;
}

export async function profile(signal?: AbortSignal): Promise<Profile> {
  const value = await get<unknown>("/auth/profile", signal);
  if (!isRow(value) || typeof value.id !== "string" || typeof value.fullName !== "string" ||
    typeof value.email !== "string" || typeof value.role !== "string" ||
    !Array.isArray(value.permissions) || !value.permissions.every((permission) => typeof permission === "string")) {
    throw new AdminApiError("Invalid account response.", 0);
  }
  return value as Profile;
}
