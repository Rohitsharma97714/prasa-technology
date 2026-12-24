import "server-only";
import sanitizeHtml from "sanitize-html";

// The backend sanitizes rich fields. Reapply an independent rendering allowlist
// so that existing/imported content cannot inject scripts, styles or event handlers.
export function RichText({ html }: { html: string }) {
  const clean = sanitizeHtml(html, {
    allowedTags: [
      "a", "blockquote", "br", "code", "del", "em", "h2", "h3", "h4", "hr",
      "li", "ol", "p", "pre", "strong", "sub", "sup", "table", "tbody",
      "td", "th", "thead", "tr", "u", "ul",
    ],
    allowedAttributes: { a: ["href", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "nofollow noopener noreferrer" }) },
  });
  return <div className="cms-rich-text" dangerouslySetInnerHTML={{ __html: clean }} />;
}
