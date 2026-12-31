"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Moon, ShieldCheck, Sun, Target, Zap } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const features = [
  { icon: BookOpen, title: "Latihan terarah", description: "Asah kemampuan dengan kumpulan latihan yang disusun untuk membantu proses belajarmu." },
  { icon: Target, title: "Evaluasi progres", description: "Kenali kekuatan dan bagian yang masih perlu ditingkatkan melalui hasil latihan." },
  { icon: Zap, title: "Belajar fleksibel", description: "Fondasi pengalaman belajar yang ringan, responsif, dan siap dikembangkan untuk mode offline." },
];

export default function HomePage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <main className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand" aria-label="NAGALA Education beranda">
          <img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="Logo NAGALA Education" />
          <span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span>
        </Link>
        <nav className="topnav" aria-label="Navigasi utama">
          <Link href="#program">Program</Link><Link href="#tentang">Tentang</Link>
        </nav>
        <div className="top-actions">
          <button className="theme-toggle" type="button" aria-label="Ganti tema" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Ganti tema">
            {mounted && theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/login" className="button button-outline">Masuk</Link>
        </div>
      </header>

      <section className="hero" id="tentang">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> RUANG BELAJAR NAGALA</div>
          <h1>Belajar lebih terarah. <span>Melangkah lebih jauh.</span></h1>
          <p className="hero-description">Temukan cara belajar yang lebih terstruktur melalui latihan, evaluasi, dan pendampingan belajar bersama NAGALA Education.</p>
          <div className="hero-actions">
            <Link href="/catalog" className="button button-primary">Jelajahi program <ArrowRight size={17} /></Link>
            <Link href="#program" className="text-link">Kenali NAGALA</Link>
          </div>
          <div className="hero-proof">
            <span><CheckCircle2 size={16} /> Belajar terarah</span>
            <span><ShieldCheck size={16} /> Akses akun pribadi</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Ilustrasi perjalanan belajar">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-card card-main">
            <div className="card-topline"><img className="mini-mark-image" src="https://imgur.com/y9vt6v8.png" alt="" /><span>LEARNING SPACE</span><span className="live-dot" /></div>
            <div className="art-heading">Your next<br /><strong>step starts here.</strong></div>
            <div className="progress-label"><span>YOUR LEARNING JOURNEY</span><strong>01 / 03</strong></div>
            <div className="progress-track"><span /></div>
            <div className="art-bottom"><span>Fokus hari ini</span><strong>Mulai dari satu soal.</strong></div>
          </div>
          <div className="floating-note note-top"><GraduationCap size={18} /><span>Grow with purpose</span></div>
          <div className="floating-note note-bottom"><span className="note-check"><CheckCircle2 size={15} /></span><span>One step at a time</span></div>
          <div className="art-stamp">N<br /><small>EST. 2020</small></div>
        </div>
      </section>

      <section className="feature-section" id="program">
        <div className="section-heading">
          <div><div className="eyebrow">BELAJAR DENGAN ARAH</div><h2>Ruang untuk berkembang.</h2></div>
          <p>Semua proses belajar dimulai dari langkah kecil yang konsisten.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return <article className="feature-card" key={feature.title}>
              <div className="feature-number">0{index + 1}</div>
              <div className="feature-icon"><Icon size={21} strokeWidth={1.8} /></div>
              <h3>{feature.title}</h3><p>{feature.description}</p>
              <span className="feature-arrow"><ArrowRight size={17} /></span>
            </article>;
          })}
        </div>
      </section>

      <section className="closing-banner">
        <div><span className="eyebrow">MULAI DARI SINI</span><h2>Siap mengambil langkah berikutnya?</h2></div>
        <Link href="/catalog" className="button button-light">Lihat program <ArrowRight size={17} /></Link>
      </section>

      <footer className="footer">
        <Link href="/" className="brand footer-brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="Logo NAGALA Education" /><span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span></Link>
        <p>Belajar bersama, bertumbuh bersama.</p><span>© {new Date().getFullYear()} NAGALA Education</span>
      </footer>
    </main>
  );
}
