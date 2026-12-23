"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { Plus, Search } from "lucide-react";
import { errorMessage, get, list, mutate, pathId, queryPath, type Row } from "@/lib/admin/api";
import { useAccount } from "./admin-shell";
import { useAdminLoad } from "./use-admin-load";
import { Badge, dateLabel, Empty, ErrorNotice, Heading, human, Loading, Pagination, Panel, statusLabel } from "./ui";
import { ResourceEditor } from "./resource-editor";
import type { Resource } from "./resource-config";

export function Collection({ title, description, path, columns, search = false, filter, action, onOpen, enabled = true, revision = 0, extraQuery = {} }: {
  title: string; description: string; path: string; columns: Resource["columns"]; search?: boolean;
  filter?: Resource["filter"]; action?: ReactNode; onOpen: (id: string) => void; enabled?: boolean; revision?: number;
  extraQuery?: Record<string, string>;
}) {
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  const [selected, setSelected] = useState("");
  const query = queryPath(path, { page, limit: 15, ...(search ? { search: term } : {}), ...(filter ? { [filter.key]: selected } : {}), ...extraQuery });
  const state = useAdminLoad(enabled ? query : "", list);
  // Parent revisions remount this component after a successful mutation.
  return <><Heading title={title} description={description}>{action}</Heading>
    {enabled && <Panel><div className="ad-toolbar">{search && <form className="ad-search" onSubmit={(event) => { event.preventDefault(); setTerm(text); setPage(1); }}><Search size={18} /><input aria-label="Search records" placeholder="Search records…" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} /><button className="ad-btn ad-btn-secondary ad-small" type="submit">Search</button></form>}
    {filter && <label className="ad-inline-label">{statusLabel(filter.key.replace(/([A-Z])/g, " $1"))}<select value={selected} onChange={(e) => { setSelected(e.target.value); setPage(1); }}><option value="">All</option>{filter.options.map((option) => <option key={option} value={option}>{option === "true" ? "Yes" : option === "false" ? "No" : statusLabel(option)}</option>)}</select></label>}
    <button className="ad-btn ad-btn-secondary ad-small" onClick={state.reload}>Refresh</button></div>
    {state.loading ? <Loading /> : state.error ? <ErrorNotice message={state.error} retry={state.reload} /> : state.data?.rows.length ? <div className="ad-table-scroll"><table className="ad-table"><thead><tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}<th scope="col">Actions</th></tr></thead><tbody>{state.data.rows.map((row) => <tr key={String(row.id)}>{columns.map((column) => <td key={column.key}>{column.kind === "badge" ? <Badge value={row[column.key]} /> : column.kind === "date" ? dateLabel(row[column.key]) : human(row[column.key])}</td>)}<td><button className="ad-btn ad-btn-secondary ad-small" onClick={() => onOpen(String(row.id))}>Open</button></td></tr>)}</tbody></table></div> : <Empty>No matching records.</Empty>}
    {state.data?.meta && <Pagination page={page} total={state.data.meta.total} totalPages={state.data.meta.totalPages} onPage={setPage} />}
    <span className="ad-sr-only">Data revision {revision}</span></Panel>}</>;
}

export function RecordActions({ resource, row, onSaved }: { resource: Resource; row: Row; onSaved: () => void }) {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [schedule, setSchedule] = useState("");
  const id = pathId(String(row.id));
  const can = (permission?: string) => Boolean(permission && account.permissions.includes(permission));
  const published = row.status === "PUBLISHED" || row.isVisible === true;
  const testimonial = resource.path === "/admin/testimonials";
  const blog = resource.path === "/admin/blogs";
  const user = resource.path === "/admin/users";
  const canEditLive = row.status === undefined || row.status === "DRAFT" || can(resource.publish);
  async function act(action: string, body?: Row, confirmation?: string) {
    if (busy || (confirmation && !window.confirm(confirmation))) return;
    setBusy(true); setError("");
    try {
      await mutate(`${resource.path}/${id}${action === "delete" ? "" : "/" + action}`, action === "delete" ? "DELETE" : "POST", body);
      onSaved();
    } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  const canPublish = can(resource.publish);
  const showPublish = canPublish && (testimonial ? !published : row.status === "DRAFT" || (blog && row.status === "SCHEDULED"));
  const showUnpublish = canPublish && (published || (blog && row.status === "SCHEDULED"));
  return <div className="ad-record-actions">{error && <ErrorNotice message={error} />}<div className="ad-actions">
    {showPublish && <button className="ad-btn ad-btn-primary" disabled={busy} onClick={() => act("publish", undefined, "Publish this record to the public API?")}>Publish</button>}
    {showUnpublish && <button className="ad-btn ad-btn-secondary" disabled={busy} onClick={() => act("unpublish", undefined, "Unpublish this record?")}>Unpublish</button>}
    {blog && can(resource.remove) && row.status !== "ARCHIVED" && <button className="ad-btn ad-btn-secondary" disabled={busy} onClick={() => act("archive", undefined, "Archive this article?")}>Archive</button>}
    {can(resource.remove) && canEditLive && <button className="ad-btn ad-btn-danger" disabled={busy} onClick={() => act("delete", undefined, `Delete this ${resource.singular}? This cannot be undone.`)}>Delete</button>}
    {user && row.id !== account.id && account.role === "SUPER_ADMIN" && <button className="ad-btn ad-btn-secondary" disabled={busy} onClick={() => act(row.isActive === true ? "deactivate" : "activate", undefined, "Change this administrator's active status?")}>{row.isActive === true ? "Deactivate" : "Activate"}</button>}
    {user && account.role === "SUPER_ADMIN" && <button className="ad-btn ad-btn-danger" disabled={busy} onClick={() => act("revoke-sessions", undefined, "Revoke all sessions for this administrator?")}>Revoke all sessions</button>}
    </div>{blog && canPublish && ["DRAFT", "SCHEDULED"].includes(String(row.status)) && <form className="ad-actions" onSubmit={(event: FormEvent) => { event.preventDefault(); const date = new Date(schedule); if (Number.isFinite(date.getTime()) && date.getTime() > Date.now()) void act("schedule", { scheduledAt: date.toISOString() }); else setError("Choose a future publication time."); }}><label>Schedule publication (local time)<input type="datetime-local" required value={schedule} onChange={(e) => setSchedule(e.target.value)} /></label><button className="ad-btn ad-btn-secondary" disabled={busy}>Schedule</button></form>}</div>;
}

function Sessions({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sessionPath = `/admin/users/${pathId(id)}/sessions`;
  const state = useAdminLoad(queryPath(sessionPath, { page, limit: 10 }), list);
  const account = useAccount();
  async function revoke(sessionId: string) {
    if (busy || !window.confirm("Revoke this session?")) return;
    setBusy(true); setError("");
    try { await mutate(`${sessionPath}/${pathId(sessionId)}/revoke`, "POST"); state.reload(); } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <Panel title="Sessions">{error && <ErrorNotice message={error} />}{state.loading ? <Loading /> : state.error ? <ErrorNotice message={state.error} retry={state.reload} /> : state.data?.rows.length ? <div className="ad-feed">{state.data.rows.map((row) => <div key={String(row.id)}><span><strong>{row.active ? "Active" : "Inactive"} session</strong><small>Created {dateLabel(row.createdAt)} · Last seen {dateLabel(row.lastSeenAt)}</small></span>{row.active === true && account.role === "SUPER_ADMIN" && <button className="ad-btn ad-btn-danger ad-small" disabled={busy} onClick={() => revoke(String(row.id))}>Revoke</button>}</div>)}</div> : <Empty>No sessions.</Empty>}{state.data?.meta && <Pagination page={page} total={state.data.meta.total} totalPages={state.data.meta.totalPages} onPage={setPage} />}</Panel>;
}

export function ResourceList({ resource }: { resource: Resource }) {
  const account = useAccount();
  const [selected, setSelected] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const can = (permission?: string) => Boolean(permission && account.permissions.includes(permission));
  const detail = useAdminLoad(selected && selected !== "new" ? `${resource.path}/${pathId(selected)}` : "", get<Row>);
  const user = resource.path === "/admin/users";
  const canCreate = can(resource.create) && (!user || account.role === "SUPER_ADMIN");
  const close = () => setSelected(null);
  const saved = () => { close(); setRevision((n) => n + 1); };
  if (selected) {
    const row = detail.data;
    const readonly = !can(resource.update) || Boolean(row && row.status && row.status !== "DRAFT" && !can(resource.publish)) || (user && account.role !== "SUPER_ADMIN");
    return <><Heading title={selected === "new" ? `Create ${resource.singular}` : `Manage ${resource.singular}`} description={resource.description}><button className="ad-btn ad-btn-secondary" onClick={close}>Back to list</button></Heading>
    {detail.loading ? <Loading /> : detail.error ? <ErrorNotice message={detail.error} retry={detail.reload} /> : (selected === "new" && canCreate) || row ? <><Panel title={row ? human(row.title ?? row.name ?? row.fullName ?? row.customerName ?? row.sourcePath) : "New record"}>{row && <RecordActions resource={resource} row={row} onSaved={saved} />}<ResourceEditor key={selected} resource={resource} row={row} onSaved={saved} onCancel={close} readOnly={selected !== "new" && readonly} /></Panel>{user && row && <Sessions id={String(row.id)} />}</> : <ErrorNotice message="This record is unavailable." />}</>;
  }
  return <Collection key={revision} revision={revision} title={resource.title} description={resource.description} path={resource.path} columns={resource.columns} search={resource.search} filter={resource.filter} onOpen={setSelected} action={canCreate && <button className="ad-btn ad-btn-primary" onClick={() => setSelected("new")}><Plus size={18} /> New {resource.singular}</button>} />;
}
