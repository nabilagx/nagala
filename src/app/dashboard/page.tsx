import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, ClipboardList, UserRound, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const displayName = user.user_metadata.full_name ?? user.user_metadata.name ?? "Teman NAGALA";
  return <main className="site-shell student-shell">
    <header className="catalog-topbar"><Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span></Link><div className="catalog-nav"><Link href="/catalog">Katalog</Link><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <section className="student-welcome"><div><div className="eyebrow">STUDENT SPACE</div><h1>Halo, {displayName.split(" ")[0]}.</h1><p>Selamat datang kembali. Yuk, lanjutkan langkah belajarmu hari ini.</p><span className="student-email">{user.email}</span></div><div className="student-welcome-mark"><BookOpen size={42} strokeWidth={1.3} /></div></section>
    <section className="student-shortcuts"><Link href="/catalog" className="student-shortcut"><span className="shortcut-icon"><BookOpen size={20} /></span><span><strong>Jelajahi katalog</strong><small>Temukan tryout dan latihan PDF</small></span><ArrowRight size={17} /></Link><article className="student-shortcut disabled"><span className="shortcut-icon"><ClipboardList size={20} /></span><span><strong>Riwayat pesanan</strong><small>Segera hadir setelah checkout aktif</small></span><span className="coming-soon">SEGERA</span></article><article className="student-shortcut disabled"><span className="shortcut-icon"><Wallet size={20} /></span><span><strong>Akses & voucher saya</strong><small>Voucher tryout dan produk digital</small></span><span className="coming-soon">SEGERA</span></article><article className="student-shortcut disabled"><span className="shortcut-icon"><UserRound size={20} /></span><span><strong>Profil pelanggan</strong><small>Lengkapi data untuk pemesanan</small></span><span className="coming-soon">SEGERA</span></article></section>
    <div className="student-note"><strong>Catatan pengembangan</strong><p>Halaman ini sudah terhubung ke akun login. Riwayat, profil, pembayaran, dan voucher akan diaktifkan setelah struktur pesanan dan database disiapkan.</p></div>
  </main>;
}
