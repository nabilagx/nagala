import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="text-link"><ArrowLeft size={16} /> Kembali ke beranda</Link>
      <section style={{ maxWidth: 460, margin: "90px auto", padding: 36, border: "1px solid var(--line)", borderRadius: 12, background: "var(--surface)", textAlign: "center" }}>
        <div className="feature-icon" style={{ margin: "0 auto 22px" }}><LockKeyhole size={23} /></div>
        <div className="eyebrow" style={{ justifyContent: "center" }}>AKUN NAGALA</div>
        <h1 style={{ font: "38px Georgia,serif", margin: "16px 0" }}>Selamat datang.</h1>
        <p className="hero-description" style={{ margin: "0 auto 22px" }}>Login Google akan diaktifkan setelah konfigurasi OAuth Supabase selesai.</p>
        <span style={{ color: "var(--muted)", fontSize: 12 }}>Autentikasi belum diaktifkan pada tahap fondasi.</span>
      </section>
    </main>
  );
}
