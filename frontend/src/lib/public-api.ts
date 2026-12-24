import "server-only";
import { connection } from "next/server";
import { backendOrigin } from "./backend-origin";

export class PublicApiError extends Error {
  constructor(public readonly status: number) {
    super("Public content is temporarily unavailable.");
    this.name = "PublicApiError";
  }
}

export type ApiRecord = Record<string, unknown>;

export function record(value: unknown): ApiRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new PublicApiError(502);
  }
  return value as ApiRecord;
}

export async function publicApi(path: string, query?: URLSearchParams) {
  // Request-time rendering prevents builds from depending on a live database.
  await connection();
  try {
    const url = new URL("/api/v1" + path, backendOrigin());
    if (query) url.search = query.toString();
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new PublicApiError(response.status);
    const result = record(await response.json());
    if (result.success !== true || !("data" in result)) throw new PublicApiError(502);
    return result;
  } catch (error) {
    if (error instanceof PublicApiError) throw error;
    throw new PublicApiError(503);
  }
}

export async function publicList(path: string, filters: Record<string, string> = {}, limitTo?: number) {
  const result: ApiRecord[] = [];
  const seen = new Set<string>();
  const limit = limitTo ?? 100;
  // Bound list collection for the existing client-side explorers. Fail visibly,
  // rather than silently presenting an incomplete catalog.
  const maxPages = limitTo ? 1 : 10;
  for (let page = 1; page <= maxPages; page++) {
    const query = new URLSearchParams({ ...filters, page: String(page), limit: String(limit) });
    const envelope = await publicApi(path, query);
    const meta = record(envelope.meta);
    if (!Array.isArray(envelope.data) || !Number.isInteger(meta.totalPages) ||
        Number(meta.totalPages) < 0 || meta.page !== page || meta.limit !== limit) {
      throw new PublicApiError(502);
    }
    for (const item of envelope.data) {
      const value = record(item);
      if (typeof value.id !== "string") throw new PublicApiError(502);
      if (!seen.has(value.id)) {
        seen.add(value.id);
        result.push(value);
      }
    }
    if (limitTo || page >= Number(meta.totalPages)) return result;
  }
  throw new PublicApiError(503);
}

export async function publicDetail(path: string) {
  try {
    return record((await publicApi(path)).data);
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) return null;
    throw error;
  }
}

// Only use this for optional site-wide chrome or homepage sections.
// Primary content pages propagate outages to their existing error boundary.
export async function optionalContent<T>(request: Promise<T>, fallback: T): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (!(error instanceof PublicApiError)) throw error;
    return fallback;
  }
}
