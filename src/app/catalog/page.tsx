import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function CatalogPage() {
  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="text-link"><ArrowLeft size={16} /> Kembali ke beranda</Link>
      <section style={{ maxWidth: 680, margin: "100px auto", textAlign: "center" }}>
        <div className="feature-icon" style={{ margin: "0 auto 24px" }}><BookOpen size={24} /></div>
        <div className="eyebrow" style={{ justifyContent: "center" }}>KATALOG NAGALA</div>
        <h1 style={{ font: "48px Georgia,serif", letterSpacing: "-1.5px" }}>Program belajar sedang disiapkan.</h1>
        <p className="hero-description" style={{ margin: "0 auto" }}>Katalog latihan dan tryout NAGALA akan segera hadir di sini.</p>
      </section>
    </main>
  );
}
