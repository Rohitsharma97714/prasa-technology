"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { errorMessage, get, isRow, list, mutate, pathId, SESSION_EXPIRED_EVENT, type Row } from "@/lib/admin/api";
import { useAccount } from "./admin-shell";
import { Collection } from "./resource-list";
import { DeleteRecord } from "./business";
import { ReferenceInput } from "./resource-editor";
import { useAdminLoad } from "./use-admin-load";
import { dateLabel, ErrorNotice, Heading, human, Loading, Panel, statusLabel } from "./ui";

export function ProfilePanel() {
  const account = useAccount();
  const router = useRouter();
  const [name, setName] = useState(account.fullName);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>, password: boolean) {
    event.preventDefault(); if (busy) return; setBusy(true); setError(""); setNotice("");
    const form = new FormData(event.currentTarget);
    try {
      if (password) {
        const newPassword = String(form.get("newPassword"));
        if (newPassword !== form.get("confirm")) { setError("Passwords do not match."); return; }
        await mutate("/auth/change-password", "POST", { currentPassword: form.get("currentPassword"), newPassword });
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT)); router.replace("/admin/login");
      } else {
        await mutate("/auth/profile", "PATCH", { fullName: name.trim() });
        setNotice("Profile updated. Your name will refresh on the next navigation.");
      }
    } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <><Heading title="My profile" description="Manage your personal account and sign-in security." />{error && <ErrorNotice message={error} />}{notice && <div className="ad-success" role="status">{notice}</div>}<div className="ad-dashboard-grid"><Panel title="Account details"><form className="ad-form" onSubmit={(e) => submit(e, false)}><label>Full name<input value={name} maxLength={120} required onChange={(e) => setName(e.target.value)} /></label><label>Email<input readOnly value={account.email} /></label><label>Role<input readOnly value={account.role} /></label><button className="ad-btn ad-btn-primary" disabled={busy}>Save profile</button></form></Panel><Panel title="Change password"><form className="ad-form" onSubmit={(e) => submit(e, true)}><label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={1024} /></label><label>New password (at least 15 characters)<input name="newPassword" type="password" autoComplete="new-password" required minLength={15} maxLength={1024} /></label><label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required minLength={15} maxLength={1024} /></label><p>All existing sessions will be revoked after a successful password change.</p><button className="ad-btn ad-btn-primary" disabled={busy}>Change password</button></form></Panel></div></>;
}

export function Roles() {
  const [id, setId] = useState("");
  const account = useAccount();
  const state = useAdminLoad(id && id !== "new" ? `/admin/roles/${pathId(id)}` : "", get<Row>);
  const close = () => setId("");
  if (!id) return <Collection title="Roles & permissions" description="Review system roles and manage authorized custom roles." path="/admin/roles" columns={[{ key: "name", label: "Role" }, { key: "isSystem", label: "System role" }, { key: "administratorCount", label: "Administrators" }]} onOpen={setId} action={account.role === "SUPER_ADMIN" && <button className="ad-btn ad-btn-primary" onClick={() => setId("new")}><Plus size={18} /> New role</button>} />;
  return <><Heading title={id === "new" ? "Create custom role" : "Role details"} description="System roles are immutable. Custom roles cannot include restricted privileges."><button className="ad-btn ad-btn-secondary" onClick={close}>Back to roles</button></Heading>{state.loading ? <Loading /> : state.error ? <ErrorNotice message={state.error} retry={state.reload} /> : <RoleEditor key={id} row={state.data} onDone={close} />}</>;
}
function RoleEditor({ row, onDone }: { row?: Row; onDone: () => void }) {
  const account = useAccount();
  const permissions = useAdminLoad("/admin/permissions", get<Row[]>);
  const [name, setName] = useState(String(row?.name ?? ""));
  const [description, setDescription] = useState(String(row?.description ?? ""));
  const [selected, setSelected] = useState<string[]>(Array.isArray(row?.permissions) ? row.permissions.map(String) : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const readOnly = row?.isSystem === true || account.role !== "SUPER_ADMIN";
  const restricted = ["users.manage", "roles.manage", "audit-logs.read", "enquiries.delete"];
  async function save(event: FormEvent, mode: "details" | "permissions" | "create") {
    event.preventDefault(); if (busy || readOnly) return; if (mode === "permissions" && !window.confirm("Replace the role's permissions? This affects assigned administrators.")) return;
    setBusy(true); setError("");
    try {
      if (mode === "create") await mutate("/admin/roles", "POST", { name, description, permissions: selected });
      else if (mode === "details") await mutate(`/admin/roles/${pathId(String(row?.id))}`, "PATCH", { name, description });
      else await mutate(`/admin/roles/${pathId(String(row?.id))}/permissions`, "PUT", { permissions: selected });
      onDone();
    } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  const items = Array.isArray(permissions.data) ? permissions.data.filter(isRow) : [];
  const groupNames = Array.from(new Set(items.map((item) => String(item.module ?? String(item.code).split(".")[0]))));
  return <><Panel title={row ? String(row.name) : "Role configuration"}>{error && <ErrorNotice message={error} />}<form className="ad-form" onSubmit={(e) => save(e, row ? "details" : "create")}><label>Role code<input required pattern="[A-Z][A-Z0-9_]{1,49}" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} disabled={readOnly || busy} /></label><label>Description<textarea maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} disabled={readOnly || busy} /></label>{!row && <p>Select the permissions below before creating the role.</p>}{permissions.loading ? <Loading /> : permissions.error ? <ErrorNotice message={permissions.error} retry={permissions.reload} /> : <div className="ad-permission-grid">{groupNames.map((group) => <fieldset className="ad-fieldset" key={group}><legend>{statusLabel(group)}</legend>{items.filter((item) => String(item.module ?? String(item.code).split(".")[0]) === group).map((item) => { const code = String(item.code); return <label className="ad-check" key={code}><input type="checkbox" checked={selected.includes(code)} disabled={readOnly || busy || restricted.includes(code)} onChange={(e) => setSelected((old) => e.target.checked ? [...old, code] : old.filter((v) => v !== code))} /><span>{code}<small>{human(item.description)}</small></span></label>; })}</fieldset>)}</div>}{!readOnly && <div className="ad-actions"><button className="ad-btn ad-btn-primary" type="submit" disabled={busy || (!row && !permissions.data)}>{row ? "Save role details" : "Create role"}</button>{row && <button type="button" className="ad-btn ad-btn-secondary" disabled={busy || !permissions.data} onClick={(e) => save(e, "permissions")}>Save permissions</button>}</div>}</form>{row && !readOnly && Number(row.administratorCount) === 0 && <DeleteRecord path={`/admin/roles/${pathId(String(row.id))}`} label="Delete custom role" onDone={onDone} />}</Panel></>;
}

const settingKeys = ["company_name", "website_title", "default_seo_title", "contact_email", "contact_phone", "social_links", "company_logo_media_id"];
const superKeys = ["website_title", "default_seo_title", "company_logo_media_id"];
const socialPlatforms = ["facebook", "instagram", "linkedin", "x", "youtube"];
export function Settings() {
  const state = useAdminLoad("/admin/settings", list);
  return <><Heading title="Website settings" description="Manage approved company details and SEO defaults stored in the database." />{state.loading ? <Loading /> : state.error ? <ErrorNotice message={state.error} retry={state.reload} /> : <div className="ad-dashboard-grid">{settingKeys.map((key) => <SettingCard key={key} settingKey={key} row={state.data?.rows.find((row) => row.key === key)} />)}</div>}</>;
}
function SettingCard({ settingKey, row }: { settingKey: string; row?: Row }) {
  const account = useAccount();
  const [value, setValue] = useState<unknown>(row?.value ?? (settingKey === "social_links" ? {} : ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const disabled = superKeys.includes(settingKey) && account.role !== "SUPER_ADMIN";
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy || disabled) return; setBusy(true); setError(""); setSaved(false);
    try {
      const output = settingKey === "social_links" && isRow(value) ? Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === "string" && v.trim())) : settingKey === "company_logo_media_id" && !value ? null : value;
      await mutate(`/admin/settings/${pathId(settingKey)}`, "PATCH", { value: output }); setSaved(true);
    } catch (issue) { setError(errorMessage(issue)); } finally { setBusy(false); }
  }
  return <Panel title={statusLabel(settingKey)}><form className="ad-form" onSubmit={submit}>{error && <ErrorNotice message={error} />}{saved && <div role="status" className="ad-success">Saved.</div>}
    {settingKey === "social_links" ? socialPlatforms.map((platform) => <label key={platform}>{statusLabel(platform)}<input type="url" maxLength={2048} disabled={disabled || busy} value={isRow(value) ? String(value[platform] ?? "") : ""} onChange={(e) => { setSaved(false); setValue((previous: unknown) => ({ ...(isRow(previous) ? previous : {}), [platform]: e.target.value })); }} /></label>) : settingKey === "company_logo_media_id" ? <ReferenceInput field={{ key: settingKey, label: "Public logo image", kind: "ref", reference: "media", nullable: true }} value={value} onChange={(v) => { setValue(v); setSaved(false); }} disabled={disabled || busy} /> : <label>Value<input required type={settingKey === "contact_email" ? "email" : settingKey === "contact_phone" ? "tel" : "text"} maxLength={settingKey === "contact_email" ? 254 : 150} disabled={disabled || busy} value={String(value ?? "")} onChange={(e) => { setValue(e.target.value); setSaved(false); }} /></label>}
    {disabled ? <small>Requires Super Admin access.</small> : <button className="ad-btn ad-btn-primary" disabled={busy}>Save setting</button>}</form></Panel>;
}

export function ActivityLogs() {
  const [id, setId] = useState("");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [filter, setFilter] = useState<Record<string, string>>({});
  const state = useAdminLoad(id ? `/admin/activity-logs/${pathId(id)}` : "", get<Row>);
  if (id) return <><Heading title="Activity detail" description="Read-only administrative audit information."><button className="ad-btn ad-btn-secondary" onClick={() => setId("")}>Back to logs</button></Heading>{state.loading ? <Loading /> : state.error ? <ErrorNotice message={state.error} retry={state.reload} /> : state.data && <Panel><dl className="ad-details">{["actorName", "adminId", "action", "entityType", "entityId", "requestId", "createdAt"].map((key) => <div key={key}><dt>{statusLabel(key.replace(/([A-Z])/g, " $1"))}</dt><dd>{key === "createdAt" ? dateLabel(state.data![key]) : human(state.data![key])}</dd></div>)}</dl></Panel>}</>;
  return <><form className="ad-toolbar ad-panel" onSubmit={(e) => { e.preventDefault(); setFilter({ action, entityType: entity }); }}><label>Action code<input maxLength={100} value={action} onChange={(e) => setAction(e.target.value)} /></label><label>Entity type<input maxLength={80} value={entity} onChange={(e) => setEntity(e.target.value)} /></label><button className="ad-btn ad-btn-secondary">Apply filters</button></form><Collection key={JSON.stringify(filter)} title="Activity logs" description="Review actual administrative actions recorded by the backend." path="/admin/activity-logs" columns={[{ key: "actorName", label: "Actor" }, { key: "action", label: "Action" }, { key: "entityType", label: "Entity" }, { key: "createdAt", label: "Time", kind: "date" }]} extraQuery={filter} onOpen={setId} /></>;
}
