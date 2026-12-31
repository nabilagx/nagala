import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { EmailAuthForm } from "@/components/auth/email-auth-form";

export default function LoginPage() {
  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="text-link"><ArrowLeft size={16} /> Kembali ke beranda</Link>
      <section className="auth-panel">
        <div className="feature-icon" style={{ margin: "0 auto 22px" }}><LockKeyhole size={23} /></div>
        <div className="eyebrow" style={{ justifyContent: "center" }}>AKUN NAGALA</div>
        <h1>Selamat datang.</h1>
        <p className="hero-description">Masuk untuk melanjutkan perjalanan belajarmu bersama NAGALA Education.</p>
        <EmailAuthForm mode="login" />
        <div className="auth-divider"><span>atau masuk dengan</span></div>
        <GoogleSignInButton />
        <p className="app-meta" style={{ marginTop: 22, fontSize: 11 }}>Dengan masuk, kamu menyetujui penggunaan akun untuk mengakses layanan NAGALA Education.</p>
      </section>
    </main>
  );
}
