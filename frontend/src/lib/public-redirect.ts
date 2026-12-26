// Mirror the backend's internal redirect normalization and protect additional
// frontend-only routes. No query strings, fragments or external locations.
const reserved = new Set(["admin", "api", "auth", "_next", "reset-password", "robots.txt", "sitemap.xml", "favicon.ico", "icon.svg"]);

export function internalRedirectPath(input: unknown): string | null {
  if (typeof input !== "string" || !input.startsWith("/") || input.startsWith("//") ||
      input.length > 500 || input.trim() !== input || /[\\?#]/.test(input) ||
      Array.from(input).some(char => char.charCodeAt(0) <= 31 || char.charCodeAt(0) === 127)) return null;

  try {
    const segments = input.split("/").filter(Boolean).map(segment => {
      let decoded = segment;
      for (let depth = 0; depth <= segment.length; depth++) {
        const next = decodeURIComponent(decoded);
        if (next === decoded) break;
        decoded = next;
      }
      if (decoded === "." || decoded === ".." || /[\\/?#]/.test(decoded) ||
          Array.from(decoded).some(char => char.charCodeAt(0) <= 31 || char.charCodeAt(0) === 127)) {
        throw new Error("Invalid segment");
      }
      return encodeURIComponent(decoded.normalize("NFC"));
    });
    const normalized = "/" + segments.join("/");
    if (normalized.length > 500 || reserved.has(segments[0]?.toLowerCase()) ||
        segments.some(segment => segment.includes("."))) return null;
    return normalized;
  } catch {
    return null;
  }
}
