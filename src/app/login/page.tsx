import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { EmailAuthForm } from "@/components/auth/email-auth-form";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const requestedNext = params.next ?? "/dashboard";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/dashboard";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(isAdminEmail(user.email) ? "/admin" : next);

  return <main className="site-shell auth-shell">
    <Link href="/" className="text-link auth-back"><ArrowLeft size={16} /> Kembali ke beranda</Link>
    <section className="auth-panel">
      <div className="feature-icon auth-icon"><LockKeyhole size={23} /></div>
      <div className="eyebrow auth-eyebrow">AKUN NAGALA</div>
      <h1>Selamat datang.</h1>
      <p className="hero-description">Masuk untuk melanjutkan perjalanan belajarmu bersama NAGALA Education.</p>
      <EmailAuthForm mode="login" next={next} />
      <div className="auth-divider"><span>atau masuk dengan</span></div>
      <GoogleSignInButton next={next} />
      <p className="app-meta auth-legal">Dengan masuk, kamu menyetujui penggunaan akun untuk mengakses layanan NAGALA Education.</p>
    </section>
  </main>;
}
