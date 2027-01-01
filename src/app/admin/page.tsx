import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ClipboardList, Package, Settings2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) redirect("/dashboard");

  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">A</span><span><strong>Administrator</strong><small>{user.email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <section className="admin-home-heading"><div className="eyebrow">ADMINISTRATION SPACE</div><h1>Selamat datang, Admin.</h1><p>Kelola pengalaman belajar dan produk digital NAGALA dari satu tempat.</p></section>
    <div className="admin-demo-alert"><strong>OPERASIONAL TOKO</strong><span>Produk tersimpan di database. Pembayaran, pengiriman PDF, dan aktivasi akses diverifikasi admin secara manual.</span></div>
    <section className="admin-home-grid"><Link href="/admin/catalog" className="admin-home-card"><span className="admin-home-icon"><Package size={22} /></span><span className="eyebrow">PRODUK</span><h2>Manajemen katalog</h2><p>Tambah produk, ubah harga demo, atur kategori, dan aktif/nonaktifkan produk.</p><strong>Buka katalog <ArrowRight size={16} /></strong></Link><Link href="/admin/orders" className="admin-home-card"><span className="admin-home-icon"><ClipboardList size={22} /></span><span className="eyebrow">TRANSAKSI</span><h2>Pesanan</h2><p>Review pembayaran, hubungi pelanggan, dan perbarui status pemenuhan.</p><strong>Buka pesanan <ArrowRight size={16} /></strong></Link><article className="admin-home-card muted"><span className="admin-home-icon"><Users size={22} /></span><span className="eyebrow">PELANGGAN</span><h2>Data pelanggan</h2><p>Kelola profil, riwayat pembelian, dan akses pelanggan.</p><span className="coming-soon">SEGERA HADIR</span></article><Link href="/admin/payment-methods" className="admin-home-card"><span className="admin-home-icon"><Settings2 size={22} /></span><span className="eyebrow">PEMBAYARAN</span><h2>Metode pembayaran</h2><p>Atur DANA, GoPay, ShopeePay, rekening bank, dan informasi tujuan transfer.</p><strong>Atur pembayaran <ArrowRight size={16} /></strong></Link></section>
  </main>;
}
