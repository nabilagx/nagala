import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthCodeErrorPage() {
  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <section className="auth-panel">
        <div className="eyebrow" style={{ justifyContent: "center" }}>LOGIN BELUM BERHASIL</div>
        <h1>Coba masuk lagi.</h1>
        <p className="app-meta">Kami belum dapat menyelesaikan proses login Google. Silakan ulangi beberapa saat lagi.</p>
        <Link className="button button-primary" href="/login"><ArrowLeft size={16} /> Kembali ke login</Link>
      </section>
    </main>
  );
}
