import type { Metadata } from "next";
import { AuthForm } from "@/components/admin/auth-form";
import "@/components/admin/admin.css";

export const metadata: Metadata = { title: "Reset administrator password", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function ResetPasswordPage() { return <AuthForm mode="reset" />; }
