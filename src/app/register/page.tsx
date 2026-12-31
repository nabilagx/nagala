import Link from "next/link";
import { ArrowLeft, UserRoundPlus } from "lucide-react";
import { EmailAuthForm } from "@/components/auth/email-auth-form";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default function RegisterPage() {
  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="text-link"><ArrowLeft size={16} /> Kembali ke beranda</Link>
      <section className="auth-panel">
        <div className="feature-icon" style={{ margin: "0 auto 22px" }}><UserRoundPlus size={23} /></div>
        <div className="eyebrow" style={{ justifyContent: "center" }}>GABUNG NAGALA</div>
        <h1>Buat akunmu.</h1>
        <p className="hero-description">Satu akun untuk mengakses latihan, tryout, dan perjalanan belajarmu.</p>
        <EmailAuthForm mode="register" />
        <div className="auth-divider"><span>atau daftar dengan</span></div>
        <GoogleSignInButton />
        <p className="app-meta" style={{ marginTop: 22, fontSize: 11 }}>Dengan mendaftar, kamu menyetujui penggunaan akun untuk mengakses layanan NAGALA Education.</p>
      </section>
    </main>
  );
}
