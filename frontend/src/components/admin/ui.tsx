"use client";

import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { isRow } from "@/lib/admin/api";

export function human(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(human).join(", ") || "—";
  if (isRow(value) && typeof value.name === "string") return value.name;
  return "—";
}

export function statusLabel(value: unknown): string {
  return human(value).replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function dateLabel(value: unknown): string {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function Badge({ value }: { value: unknown }) {
  const tone = ["PUBLISHED", "CLOSED", "PUBLIC", "ACTIVE", "APPROVED", "VISIBLE"].includes(String(value)) ? "good"
    : ["NEW", "DRAFT", "SCHEDULED", "IN_PROGRESS", "CONTACTED", "PRIVATE", "HIDDEN"].includes(String(value)) ? "warm" : "neutral";
  return <span className={`ad-badge ad-badge-${tone}`}>{statusLabel(value)}</span>;
}

export function Heading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="ad-page-heading"><div><h1>{title}</h1><p>{description}</p></div>{children && <div className="ad-actions">{children}</div>}</div>;
}

export function Loading({ text = "Loading…" }: { text?: string }) {
  return <div className="ad-feedback" role="status"><LoaderCircle className="ad-spin" size={22} /><span>{text}</span></div>;
}

export function ErrorNotice({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="ad-error" role="alert"><AlertCircle size={19} /><span>{message}</span>{retry && <button type="button" className="ad-btn ad-btn-secondary ad-small" onClick={retry}><RefreshCw size={15} /> Retry</button>}</div>;
}

export function Empty({ children = "No records found." }: { children?: ReactNode }) {
  return <div className="ad-empty">{children}</div>;
}

export function Panel({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="ad-panel">{title && <div className="ad-panel-heading"><h2>{title}</h2>{action}</div>}{children}</section>;
}

export function Pagination({ page, total, totalPages, onPage }: { page: number; total: number; totalPages: number; onPage: (page: number) => void }) {
  return <div className="ad-pagination"><span>{total.toLocaleString("en-IN")} records</span><div className="ad-actions"><button className="ad-btn ad-btn-secondary ad-small" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button><span>Page {page} of {Math.max(1, totalPages)}</span><button className="ad-btn ad-btn-secondary ad-small" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next</button></div></div>;
}
