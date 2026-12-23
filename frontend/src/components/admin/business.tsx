"use client";
import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Plus, Upload } from "lucide-react";
import { errorMessage, get, isRow, mutate, pathId, type Row } from "@/lib/admin/api";
import { useAccount } from "./admin-shell";
import { Collection } from "./resource-list";
import { useAdminLoad } from "./use-admin-load";
import { Badge, dateLabel, Empty, ErrorNotice, Heading, human, Loading, Panel, statusLabel } from "./ui";

export function Enquiries() {
  const [id, setId] = useState("");
  const account = useAccount();
  const detail = useAdminLoad(id ? `/admin/enquiries/${pathId(id)}` : "", get<Row>);
  if (!id) return <Collection title="Enquiries" description="Review contact and quotation requests submitted to the website." path="/admin/enquiries" columns={[{ key: "fullName", label: "Name" }, { key: "serviceName", label: "Service" }, { key: "status", label: "Status", kind: "badge" }, { key: "createdAt", label: "Received", kind: "date" }]} search filter={{ key: "status", options: ["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"] }} onOpen={setId} />;
  return <><Heading title="Enquiry details" description="Review the submission and manage its status."><button className="ad-btn ad-btn-secondary" onClick={() => setId("")}>Back to enquiries</button></Heading>{detail.loading ? <Loading /> : detail.error ? <ErrorNotice message={detail.error} retry={detail.reload} /> : detail.data && <><Panel title={human(detail.data.fullName)}><dl className="ad-details">{["email", "phone", "companyName", "serviceName", "subject", "budget", "source", "status", "privacyConsent", "consentVersion", "consentAt", "createdAt"].map((key) => <div key={key}><dt>{statusLabel(key.replace(/([A-Z])/g, " $1"))}</dt><dd>{key.endsWith("At") ? dateLabel(detail.data![key]) : human(detail.data![key])}</dd></div>)}</dl><h3>Message</h3><p className="ad-pre">{human(detail.data.message)}</p></Panel>{account.permissions.includes("enquiries.update") && <EnquiryActions key={`${id}:${String(detail.data.updatedAt)}`} row={detail.data} reload={detail.reload} />}{account.permissions.includes("enquiries.delete") && <DeleteRecord path={`/admin/enquiries/${pathId(id)}`} label="Delete enquiry" onDone={() => setId("")} />}</>}</>;
}
function EnquiryActions({ row, reload }: { row: Row; reload: () => void }) {
  const [status, setStatus] = useState(String(row.status));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const base = `/admin/enquiries/${pathId(String(row.id))}`;
  const notes = useAdminLoad(base + "/notes", get<Row[]>);
  async function update(event: FormEvent, isNote: boolean) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    try { await mutate(base + (isNote ? "/notes" : "/status"), isNote ? "POST" : "PATCH", isNote ? { note: note.trim() } : { status }); if (isNote) { setNote(""); notes.reload(); } else reload(); }
    catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <Panel title="Manage enquiry">{error && <ErrorNotice message={error} />}<form className="ad-actions" onSubmit={(e) => update(e, false)}><label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}>{["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"].map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><button className="ad-btn ad-btn-primary" disabled={busy || status === row.status}>Update status</button></form><h3>Internal notes</h3>{notes.loading ? <Loading /> : notes.error ? <ErrorNotice message={notes.error} retry={notes.reload} /> : Array.isArray(notes.data) && notes.data.length ? <div className="ad-feed">{notes.data.filter(isRow).map((entry) => <div key={String(entry.id)}><span><p className="ad-pre">{human(entry.note)}</p><small>{dateLabel(entry.createdAt)}</small></span></div>)}</div> : <Empty>No notes yet.</Empty>}<form className="ad-form" onSubmit={(e) => update(e, true)}><label>Add an internal note<textarea required maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} rows={4} /></label><button className="ad-btn ad-btn-primary" disabled={busy || !note.trim()}>Add note</button></form></Panel>;
}

export function DeleteRecord({ path, label, onDone }: { path: string; label: string; onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (busy || !window.confirm(`${label}? This action cannot be undone.`)) return;
    setBusy(true); setError("");
    try { await mutate(path, "DELETE"); onDone(); } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <div className="ad-record-actions">{error && <ErrorNotice message={error} />}<button className="ad-btn ad-btn-danger" onClick={remove} disabled={busy}>{label}</button></div>;
}

export function MediaLibrary() {
  const account = useAccount();
  const [id, setId] = useState("");
  const [upload, setUpload] = useState(false);
  const [revision, setRevision] = useState(0);
  const detail = useAdminLoad(id ? `/admin/media/${pathId(id)}` : "", get<Row>);
  const canList = account.permissions.includes("media.update");
  const done = () => { setId(""); setUpload(false); setRevision((n) => n + 1); };
  if (upload) return <><Heading title="Upload image" description="Upload a genuine website asset."><button className="ad-btn ad-btn-secondary" onClick={done}>Cancel</button></Heading><Panel><MediaForm onDone={done} /></Panel></>;
  if (id) return <><Heading title="Image details" description="Manage the image metadata and availability."><button className="ad-btn ad-btn-secondary" onClick={done}>Back to media</button></Heading>{detail.loading ? <Loading /> : detail.error ? <ErrorNotice message={detail.error} retry={detail.reload} /> : detail.data && <Panel title={human(detail.data.originalName)}><div className="ad-media-preview"><Image src={`/api/v1/admin/media/${pathId(id)}/content`} alt={String(detail.data.altText ?? "")} width={640} height={360} unoptimized /></div><p>Media UUID: <code>{id}</code></p><p>{human(detail.data.mimeType)} · {human(detail.data.sizeBytes)} bytes · <Badge value={detail.data.visibility} /></p><MediaForm key={id} row={detail.data} onDone={done} />{account.permissions.includes("media.delete") && <DeleteRecord path={`/admin/media/${pathId(id)}`} label="Delete image" onDone={done} />}</Panel>}</>;
  return <Collection key={revision} title="Media library" description={canList ? "Upload and organize website images." : "Upload images. Your role does not permit browsing private media."} path="/admin/media" enabled={canList} columns={[{ key: "originalName", label: "File name" }, { key: "visibility", label: "Visibility", kind: "badge" }, { key: "mimeType", label: "Format" }, { key: "createdAt", label: "Uploaded", kind: "date" }]} search filter={{ key: "visibility", options: ["PUBLIC", "PRIVATE"] }} onOpen={setId} action={account.permissions.includes("media.upload") && <button className="ad-btn ad-btn-primary" onClick={() => setUpload(true)}><Plus size={18} /> Upload image</button>} />;
}
function MediaForm({ row, onDone }: { row?: Row; onDone: () => void }) {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canVisibility = account.permissions.includes("media.delete");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      if (!row) {
        const file = form.get("file");
        if (!(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Invalid image");
        await mutate("/admin/media/upload", "POST", form);
      } else {
        const body: Row = { altText: String(form.get("altText") ?? "").trim() || null, caption: String(form.get("caption") ?? "").trim() || null };
        if (canVisibility) body.visibility = form.get("visibility");
        await mutate(`/admin/media/${pathId(String(row.id))}`, "PATCH", body);
      }
      onDone();
    } catch (issue) { setError(issue instanceof Error && issue.message === "Invalid image" ? "Choose a JPEG, PNG or WebP image of at most 5 MB." : errorMessage(issue)); } finally { setBusy(false); }
  }
  return <form className="ad-form" onSubmit={submit}>{error && <ErrorNotice message={error} />}{!row && <label>Image file<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /><small>JPEG, PNG or WebP. Maximum 5 MB. The server validates and re-encodes images.</small></label>}<label>Alternative text<input name="altText" maxLength={250} defaultValue={String(row?.altText ?? "")} /></label><label>Caption<input name="caption" maxLength={250} defaultValue={String(row?.caption ?? "")} /></label>{canVisibility && <label>Visibility<select name="visibility" defaultValue={String(row?.visibility ?? "PRIVATE")}><option value="PRIVATE">Private</option><option value="PUBLIC">Public</option></select></label>}<button className="ad-btn ad-btn-primary" disabled={busy}><Upload size={17} /> {busy ? "Saving…" : row ? "Save metadata" : "Upload"}</button></form>;
}
