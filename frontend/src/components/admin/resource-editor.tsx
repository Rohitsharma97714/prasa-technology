"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { errorMessage, list, mutate, pathId, queryPath, type Row } from "@/lib/admin/api";
import { useAccount } from "./admin-shell";
import { fieldPayload, initialField, type Field, type Resource } from "./resource-config";
import { useAdminLoad } from "./use-admin-load";
import { ErrorNotice, human } from "./ui";

export function ReferenceInput({ field, value, onChange, disabled }: { field: Field; value: unknown; onChange: (v: unknown) => void; disabled?: boolean }) {
  const account = useAccount();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const reference = field.reference ?? "media";
  const admin = reference === "media" ? account.permissions.includes("media.update") : reference === "roles" || account.permissions.includes("categories.manage");
  // Choose public media for editors without access to the private library.
  const paginated = admin || reference === "media";
  const path = queryPath(`${admin ? "/admin" : ""}/${reference}`, paginated ? { page, limit: 50, ...(reference !== "roles" ? { search: term } : {}), ...(reference === "media" && admin ? { visibility: "PUBLIC" } : {}) } : {});
  const localSearch = !paginated;
  const data = useAdminLoad(path, list);
  const selected = field.kind === "refs" ? Array.isArray(value) ? value.map(String) : [] : typeof value === "string" && value ? [value] : [];
  return <div className="ad-reference"><div className="ad-reference-search">{reference !== "roles" && <><input aria-label={`Search ${field.label}`} value={search} maxLength={100} onChange={(e) => setSearch(e.target.value)} placeholder="Search records" disabled={disabled} /><button type="button" className="ad-btn ad-btn-secondary ad-small" disabled={disabled} onClick={() => { setTerm(search); setPage(1); }}>Search</button></>}</div>
    {data.error && <small className="ad-field-error">{data.error}</small>}
    <select aria-label={field.label} disabled={disabled} multiple={field.kind === "refs"} size={field.kind === "refs" ? 5 : undefined} required={field.required} value={field.kind === "refs" ? selected : selected[0] ?? ""} onChange={(e) => { if (field.kind === "refs") onChange(Array.from(e.target.selectedOptions, (o) => o.value)); else onChange(e.target.value); }}>
      {field.kind !== "refs" && <option value="">{data.loading ? "Loading options…" : "Select a record"}</option>}
      {selected.filter((id) => !data.data?.rows.some((item) => item.id === id)).map((id) => <option key={id} value={id}>{id} (selected)</option>)}
      {data.data?.rows.filter((item) => !localSearch || selected.includes(String(item.id)) || human(item.name ?? item.id).toLowerCase().includes(term.toLowerCase())).map((item) => <option key={String(item.id)} value={String(item.id)}>{human(item.name ?? item.originalName ?? item.altText ?? item.caption ?? item.title ?? item.id)}</option>)}
    </select>
    {data.data?.meta && data.data.meta.totalPages > 1 && <div className="ad-actions"><button type="button" className="ad-btn ad-btn-secondary ad-small" disabled={page <= 1 || disabled} onClick={() => setPage(page - 1)}>Previous options</button><small>{page} / {data.data.meta.totalPages}</small><button type="button" className="ad-btn ad-btn-secondary ad-small" disabled={page >= data.data.meta.totalPages || disabled} onClick={() => setPage(page + 1)}>Next options</button></div>}
    {reference !== "roles" && field.kind !== "refs" && <input aria-label={`${field.label} UUID`} value={selected[0] ?? ""} placeholder="Or paste record UUID" disabled={disabled} onChange={(e) => onChange(e.target.value.trim())} />}
  </div>;
}

export function FieldInput({ field, value, onChange, disabled }: { field: Field; value: unknown; onChange: (v: unknown) => void; disabled?: boolean }) {
  const common = { disabled, required: field.required, name: field.key };
  const str = typeof value === "string" || typeof value === "number" ? String(value) : "";
  if (field.kind === "boolean") return <label className="ad-check"><input type="checkbox" checked={value === true} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {field.label}</label>;
  if (field.kind === "objects") {
    const rows = Array.isArray(value) ? value : [];
    return <fieldset className="ad-fieldset"><legend>{field.label}</legend>{rows.map((item, index) => <div className="ad-repeat" key={index}>{field.columns?.map((column) => <label key={column.key}>{column.label}<input type={column.number ? "number" : "text"} min={column.number ? 0 : undefined} max={column.number ? 100000 : undefined} value={String(item[column.key] ?? "")} disabled={disabled} onChange={(e) => onChange(rows.map((row, i) => i === index ? { ...row, [column.key]: column.number ? Number(e.target.value) : e.target.value } : row))} /></label>)}<button type="button" className="ad-btn ad-btn-danger ad-small" disabled={disabled} onClick={() => onChange(rows.filter((_, i) => i !== index))}><Trash2 size={15} /> Remove</button></div>)}<button type="button" className="ad-btn ad-btn-secondary ad-small" disabled={disabled || rows.length >= (field.max ?? 30)} onClick={() => onChange([...rows, Object.fromEntries((field.columns ?? []).map((column) => [column.key, column.number ? 0 : ""]))])}><Plus size={16} /> Add item</button></fieldset>;
  }
  if (field.kind === "ref" || field.kind === "refs") return <fieldset className="ad-fieldset"><legend>{field.label}{field.required ? " *" : ""}</legend><ReferenceInput field={field} value={value} onChange={onChange} disabled={disabled} /></fieldset>;
  return <label className={field.kind === "html" || field.kind === "textarea" || field.kind === "array" ? "ad-wide" : ""}>{field.label}{field.required && " *"}
    {field.kind === "select" ? <select {...common} value={str} onChange={(e) => onChange(e.target.value)}>{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
    : field.kind === "array" ? <textarea {...common} rows={4} value={Array.isArray(value) ? value.join("\n") : ""} onChange={(e) => onChange(e.target.value.split("\n"))} />
    : field.kind === "html" || field.kind === "textarea" ? <><textarea {...common} rows={field.kind === "html" ? 9 : 4} maxLength={field.max} value={str} onChange={(e) => onChange(e.target.value)} />{field.kind === "html" && <small>Plain text or HTML source. The backend sanitizes submitted content.</small>}</>
    : <input {...common} type={field.kind === "number" ? "number" : field.kind === "password" ? "password" : field.kind === "email" ? "email" : "text"} autoComplete={field.kind === "password" ? "new-password" : undefined} value={str} min={field.kind === "number" ? field.min : undefined} max={field.kind === "number" ? field.max : undefined} minLength={field.kind === "password" ? field.min : undefined} maxLength={field.kind !== "number" ? field.max : undefined} onChange={(e) => onChange(e.target.value)} />}
  </label>;
}

export function ResourceEditor({ resource, row, onSaved, onCancel, readOnly = false }: { resource: Resource; row?: Row; onSaved: () => void; onCancel: () => void; readOnly?: boolean }) {
  const account = useAccount();
  const fields = resource.fields.filter((field) => !(row && field.createOnly) && !(resource.path === "/admin/users" && row?.id === account.id && ["email", "roleId"].includes(field.key)));
  const [values, setValues] = useState<Row>(() => Object.fromEntries(fields.map((field) => [field.key, initialField(field, row)])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy || readOnly) return; setBusy(true); setError("");
    try {
      const body: Row = {};
      for (const field of fields) {
        let value = values[field.key];
        if (row && JSON.stringify(value) === JSON.stringify(initialField(field, row))) continue;
        if (!row && !field.required && value === "" && !field.nullable) continue;
        if (field.kind === "array" && Array.isArray(value)) value = value.map(String).map((item) => item.trim()).filter(Boolean);
        body[field.key] = fieldPayload(field, value);
      }
      if (!row || Object.keys(body).length) await mutate(row ? `${resource.path}/${pathId(String(row.id))}` : resource.path, row ? "PATCH" : "POST", body);
      onSaved();
    } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <form className="ad-form" onSubmit={submit}>{error && <ErrorNotice message={error} />}<div className="ad-form-grid">{fields.map((field) => <FieldInput key={field.key} field={field} value={values[field.key]} disabled={readOnly || busy} onChange={(value) => setValues((old) => ({ ...old, [field.key]: value }))} />)}</div><div className="ad-actions"><button type="button" className="ad-btn ad-btn-secondary" disabled={busy} onClick={onCancel}>{readOnly ? "Close" : "Cancel"}</button>{!readOnly && <button type="submit" className="ad-btn ad-btn-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>}</div></form>;
}
