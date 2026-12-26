"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { AdminApiError, errorMessage, mutate, profile, SESSION_EXPIRED_EVENT, type Profile } from "@/lib/admin/api";
import { permitted, sections } from "./navigation";
import { ErrorNotice, Loading } from "./ui";

const Account = createContext<Profile | null>(null);
export function useAccount() {
  const account = useContext(Account);
  if (!account) throw new Error("An authenticated administrator is required.");
  return account;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<{ path: string; account?: Profile; error?: string }>();
  const [revision, setRevision] = useState(0);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let latest = 0;
    const load = () => {
      const requestId = ++latest;
      profile(controller.signal).then((account) => {
        if (!controller.signal.aborted && latest === requestId) setState({ path: pathname, account });
      }, (error) => {
        if (controller.signal.aborted || latest !== requestId) return;
        setState({ path: pathname, error: errorMessage(error) });
        if (error instanceof AdminApiError && error.status === 401) router.replace("/admin/login");
      });
    };
    const expire = () => { controller.abort(); setState({ path: pathname, error: "Your session has expired." }); router.replace("/admin/login"); };
    load();
    window.addEventListener("focus", load);
    window.addEventListener(SESSION_EXPIRED_EVENT, expire);
    return () => {
      controller.abort();
      window.removeEventListener("focus", load);
      window.removeEventListener(SESSION_EXPIRED_EVENT, expire);
    };
  }, [pathname, revision, router]);
  async function logout() {
    setBusy(true); setActionError("");
    try { await mutate("/auth/logout", "POST"); setState(undefined); router.replace("/admin/login"); }
    catch (error) { setActionError(errorMessage(error)); }
    finally { setBusy(false); }
  }
  const account = state?.path === pathname ? state.account : undefined;
  if (!account) return <div className="ad-root ad-gate"><div className="ad-brand ad-gate-brand"><ShieldCheck /> PRASA Technology</div>{state?.path === pathname && state.error ? <><ErrorNotice message={state.error} retry={() => setRevision((n) => n + 1)} /><Link href="/admin/login">Return to sign in</Link></> : <Loading text="Verifying your session…" />}</div>;
  const current = sections.find(({ id }) => pathname === `/admin/${id}`);
  const visible = sections.filter((item) => permitted(item, account.permissions));
  return <Account.Provider value={account}><div className="ad-root ad-shell">
    <aside className={`ad-sidebar ${menu ? "ad-sidebar-open" : ""}`}>
      <Link href="/admin/dashboard" className="ad-brand" onClick={() => setMenu(false)}><span className="ad-brand-icon"><ShieldCheck size={23} /></span><span>PRASA<span className="ad-brand-sub">Technology · Admin</span></span></Link>
      <nav aria-label="Administration navigation">{Array.from(new Set(visible.map(({ group }) => group))).map((group) => <div className="ad-nav-group" key={group}><p>{group}</p>{visible.filter((item) => item.group === group).map((item) => <Link key={item.id} href={`/admin/${item.id}`} className={current?.id === item.id ? "ad-nav-active" : ""} aria-current={current?.id === item.id ? "page" : undefined} onClick={() => setMenu(false)} prefetch={false}><span>{item.label}</span>{current?.id === item.id && <ChevronRight size={16} />}</Link>)}</div>)}</nav>
      <Link href="/" className="ad-site-link">Public website <ArrowUpRight size={16} /></Link>
    </aside>
    {menu && <button className="ad-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />}
    <div className="ad-main">
      <header className="ad-topbar"><div className="ad-actions"><button className="ad-menu ad-btn ad-btn-secondary" aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button><span className="ad-crumb">Administration <ChevronRight size={15} /> <strong>{current?.label ?? "Dashboard"}</strong></span></div><div className="ad-account"><Link href="/admin/profile" className="ad-account-info"><span className="ad-avatar">{account.fullName.trim().slice(0, 1).toUpperCase()}</span><span><strong>{account.fullName}</strong><small>{account.role.replaceAll("_", " ")}</small></span></Link><button className="ad-btn ad-btn-secondary ad-small" onClick={logout} disabled={busy} aria-label="Sign out"><LogOut size={16} /><span className="ad-logout-label">Sign out</span></button></div></header>
      <main className="ad-content">{actionError && <ErrorNotice message={actionError} />}{current && !permitted(current, account.permissions) ? <ErrorNotice message="You do not have permission to view this section." /> : children}</main>
    </div></div></Account.Provider>;
}
