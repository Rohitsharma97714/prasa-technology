// Server-side only. Never derive this origin from request headers.
export function backendOrigin(): string {
  const configured = process.env.BACKEND_API_ORIGIN ??
    (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "");
  if (!configured) throw new Error("BACKEND_API_ORIGIN is not configured.");
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash) {
    throw new Error("BACKEND_API_ORIGIN must be an HTTP(S) origin.");
  }
  return url.origin;
}
