"use client";
import Link from "next/link";
import { ArrowUpRight, FileText, FolderKanban, Mail, Image, Users, BriefcaseBusiness, MessageSquareQuote } from "lucide-react";
import { get, isRow, type Row } from "@/lib/admin/api";
import { useAccount } from "./admin-shell";
import { useAdminLoad } from "./use-admin-load";
import { Badge, dateLabel, Empty, ErrorNotice, Heading, human, Loading, Panel, statusLabel } from "./ui";

const tiles = [
  { key: "services", label: "Services", icon: BriefcaseBusiness, route: "services" },
  { key: "projects", label: "Projects", icon: FolderKanban, route: "projects" },
  { key: "blogs", label: "Articles", icon: FileText, route: "blogs" },
  { key: "enquiries", label: "Enquiries", icon: Mail, route: "enquiries" },
  { key: "media", label: "Media", icon: Image, route: "media" },
  { key: "testimonials", label: "Testimonials", icon: MessageSquareQuote, route: "testimonials" },
  { key: "administrators", label: "Administrators", icon: Users, route: "users" },
];
function groups(value: unknown) { return Array.isArray(value) ? value.filter(isRow) : []; }
function count(row: Row) { return isRow(row._count) && typeof row._count._all === "number" ? row._count._all : 0; }
export function Dashboard() {
  const account = useAccount();
  const stats = useAdminLoad("/admin/dashboard/stats", get<Row>);
  const activity = useAdminLoad("/admin/dashboard/recent-activities", get<Row[]>);
  return <><Heading title="Dashboard" description={`Welcome back, ${account.fullName}. Here is your current website activity.`}><button className="ad-btn ad-btn-secondary" onClick={() => { stats.reload(); activity.reload(); }}>Refresh</button></Heading>
  {stats.loading && <Loading />}{stats.error && <ErrorNotice message={stats.error} retry={stats.reload} />}
  {stats.data && <><div className="ad-stat-grid">{tiles.filter(({ key }) => Object.hasOwn(stats.data!, key)).map(({ key, label, icon: Icon, route }) => { const value = stats.data![key]; const rows = groups(value); const total = typeof value === "number" ? value : rows.reduce((sum, row) => sum + count(row), 0); return <Link href={`/admin/${route}`} className="ad-stat" key={key}><div className="ad-stat-top"><span className="ad-stat-icon"><Icon size={22} /></span><ArrowUpRight size={17} /></div><small>{label}</small><strong>{total.toLocaleString("en-IN")}</strong>{rows.length > 0 && <span className="ad-stat-breakdown">{rows.map((row) => `${count(row)} ${row.status ? statusLabel(row.status) : row.isActive ? "active" : "inactive"}`).join(" · ")}</span>}</Link>; })}</div>
  <div className="ad-dashboard-grid">{Object.hasOwn(stats.data, "recentEnquiries") && <Panel title="Recent enquiries" action={<Link href="/admin/enquiries">View all</Link>}>{groups(stats.data.recentEnquiries).length ? <div className="ad-feed">{groups(stats.data.recentEnquiries).map((row) => <div key={String(row.id)}><span><strong>{human(row.serviceName)}</strong><small>{dateLabel(row.createdAt)}</small></span><Badge value={row.status} /></div>)}</div> : <Empty>No enquiries yet.</Empty>}</Panel>}
  <Panel title="Recent activity">{activity.loading ? <Loading /> : activity.error ? <ErrorNotice message={activity.error} retry={activity.reload} /> : activity.data?.length ? <div className="ad-feed">{activity.data.map((row) => <div key={String(row.id)}><span><strong>{statusLabel(row.action)}</strong><small>{human(row.entityType)} · {dateLabel(row.createdAt)}</small></span></div>)}</div> : <Empty>No activity available.</Empty>}</Panel></div></>}
  </>;
}
