import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight, BookOpen, BookmarkCheck, CalendarDays, ChartNoAxesCombined,
  Flame, GraduationCap, LockKeyhole, Sparkles, Target, Trophy, Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import orderStyles from "./orders.module.css";
import { StudentAccessCards } from "@/components/catalog/student-access-cards";
import { StudentInvoiceDownload } from "@/components/catalog/student-invoice-download";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: recentOrders } = await supabase.from("orders").select("id,order_code,customer_name,amount,subtotal_amount,discount_amount,voucher_code,status,created_at,order_items(id,product_name,category,delivery_type,quantity,unit_price,delivery_status,access_codes(redeemed_at,expires_at))").order("created_at", { ascending: false });
  const displayName = user.user_metadata.full_name ?? user.user_metadata.name ?? "Teman NAGALA";
  const firstName = displayName.trim().split(/\s+/)[0] || "Teman";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <main className="site-shell student-shell">
      <header className="catalog-topbar student-topbar">
        <Link href="/" className="brand" aria-label="NAGALA Education beranda">
          <img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="" />
          <span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span>
        </Link>
        <nav className="catalog-nav" aria-label="Navigasi siswa">
          <Link href="/catalog">Katalog belajar</Link>
          <Link href="/redeem">Redeem kode</Link>
          <Link href="/dashboard" className="student-nav-active">Dashboard</Link>
          <form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form>
        </nav>
      </header>

      <section className="student-hero">
        <div className="student-hero-pattern" aria-hidden="true" />
        <div className="student-hero-copy">
          <div className="student-hero-kicker"><Sparkles size={14} /> RUANG BELAJAR NAGALA</div>
          <h1>Setiap langkah kecil,<br /><em>membawa kamu lebih dekat.</em></h1>
          <p>Belajar dengan ritmemu. Latihan sedikit demi sedikit, lalu lihat kemampuanmu berkembang.</p>
        </div>
        <div className="student-hero-art" aria-hidden="true">
          <div className="student-art-orbit orbit-a" />
          <div className="student-art-orbit orbit-b" />
          <div className="student-art-book"><BookOpen size={62} strokeWidth={1.2} /></div>
          <span className="student-art-star star-a">✦</span><span className="student-art-star star-b">✧</span>
          <span className="student-art-pill">LEARN · GROW · SHINE</span>
        </div>
      </section>

      <section className="student-progress-card" aria-label="Ringkasan belajar">
        <div className="student-profile-block">
          <div className="student-avatar">{initial}</div>
          <div className="student-profile-copy">
            <span className="student-overline">SELAMAT DATANG KEMBALI</span>
            <h2>{firstName}!</h2>
            <p>{user.email}</p>
          </div>
          <span className="student-member-chip"><GraduationCap size={14} /> Siswa NAGALA</span>
        </div>
        <div className="student-progress-divider" />
        <div className="student-goal-block">
          <div className="student-goal-heading">
            <span><Target size={17} /> Target latihan harian</span>
            <strong>0 <small>/ 60 soal</small></strong>
          </div>
          <div className="student-goal-track"><span /></div>
          <p>Mulai latihan pertamamu hari ini. Satu soal pun tetap sebuah kemajuan.</p>
        </div>
        <div className="student-xp-block">
          <div className="student-xp-icon"><Zap size={19} fill="currentColor" /></div>
          <div><span>POIN BELAJAR</span><strong>0 <small>XP</small></strong><p>Kumpulkan dari latihan</p></div>
        </div>
      </section>

      <section className="student-dashboard-content">
        <div className="student-section-heading">
          <div><span className="student-section-kicker">PERJALANANMU</span><h2>Belajar hari ini</h2></div>
          <span className="student-date-chip"><CalendarDays size={14} /> Mulai kapan saja</span>
        </div>

        <div className="student-stat-grid">
          <article className="student-stat-card">
            <span className="student-stat-icon stat-icon-orange"><BookOpen size={19} /></span>
            <div><span>Soal dikerjakan</span><strong>0</strong><small>Belum ada aktivitas latihan</small></div>
          </article>
          <article className="student-stat-card">
            <span className="student-stat-icon stat-icon-red"><ChartNoAxesCombined size={19} /></span>
            <div><span>Akurasi jawaban</span><strong>—</strong><small>Nilai muncul setelah latihan</small></div>
          </article>
          <article className="student-stat-card">
            <span className="student-stat-icon stat-icon-gold"><Flame size={19} /></span>
            <div><span>Streak belajar</span><strong>0 <small>hari</small></strong><small>Bangun kebiasaan belajarmu</small></div>
          </article>
        </div>

        <div className="student-main-grid">
          <section className="student-start-card">
            <div className="student-start-decoration"><BookOpen size={86} strokeWidth={1} /></div>
            <span className="student-section-kicker">LANGKAH PERTAMAMU</span>
            <h3>Siap mengasah<br />kemampuan?</h3>
            <p>Pilih latihan atau paket tryout yang sesuai dengan kebutuhan belajarmu.</p>
            <Link href="/catalog" className="student-start-button">Jelajahi katalog <ArrowRight size={17} /></Link>
          </section>
          <section className="student-quick-panel">
            <div className="student-quick-heading"><h3>Akses cepat</h3><span>RUANG SISWA</span></div>
            <Link href="/catalog" className="student-quick-link">
              <span className="student-quick-icon"><BookOpen size={18} /></span><span><strong>Katalog latihan</strong><small>Tryout dan latihan PDF</small></span><ArrowRight size={16} />
            </Link>
            <Link href="#pesanan" className="student-quick-link">
              <span className="student-quick-icon"><BookmarkCheck size={18} /></span><span><strong>Riwayat pesanan</strong><small>Lihat status pembelianmu</small></span><ArrowRight size={16} />
            </Link>
            <div className="student-quick-link is-coming">
              <span className="student-quick-icon"><Trophy size={18} /></span><span><strong>Peringkat belajar</strong><small>Leaderboard NAGALA</small></span><span className="student-coming-label"><LockKeyhole size={11} /> Segera</span>
            </div>
          </section>
        </div>

        <StudentAccessCards />

        <section id="pesanan" className={orderStyles.ordersSection}>
          <div className={orderStyles.heading}><div><span>PEMBELIANMU</span><h2>Riwayat pesanan</h2><p>Semua status pesanan dan pengiriman yang diperbarui oleh admin.</p></div><span className={orderStyles.orderCount}>{(recentOrders ?? []).length} pesanan</span></div>
          {!recentOrders?.length ? <div className={orderStyles.empty}>Belum ada pesanan. Produk yang kamu checkout akan muncul di sini.</div> : <div className={orderStyles.historyGroups}>
            {([{key:"WEBSITE",title:"UTBK & TRYOUT",subtitle:"Akses website dan kode redeem",items:(recentOrders??[]).flatMap((order:any)=> (order.order_items??[]).filter((item:any)=>item.delivery_type!=="PDF").map((item:any)=>({order,item})) )},{key:"PDF",title:"LATIHAN PDF",subtitle:"File latihan yang dikirim admin melalui WhatsApp",items:(recentOrders??[]).flatMap((order:any)=> (order.order_items??[]).filter((item:any)=>item.delivery_type==="PDF").map((item:any)=>({order,item})))}] as const).map(group=><section className={orderStyles.historyGroup} key={group.key}>
              <div className={orderStyles.groupHeading}><div><h3>{group.title}</h3><p>{group.subtitle}</p></div><span>{group.items.length} produk</span></div>
              {group.items.length===0?<div className={orderStyles.emptyGroup}>Belum ada pembelian pada kategori ini.</div>:<div className={orderStyles.historyGrid}>{group.items.map(({order,item}:any)=><article className={orderStyles.order} key={item.id}>
                <div className={orderStyles.orderTop}><strong>{item.product_name}</strong><span>{new Date(order.created_at).toLocaleDateString("id-ID",{dateStyle:"medium"})}</span></div>
                <div className={orderStyles.orderMeta}><code>{order.order_code}</code><strong>{new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(item.unit_price*item.quantity)}</strong></div>
                <div className={orderStyles.statusStack}>
                  <div className={orderStyles.statusLine}><span>Status pembayaran</span><b data-status={order.status}>{({WAITING_PAYMENT:"Menunggu pembayaran",PAYMENT_REVIEW:"Sedang diverifikasi",PAID:"Lunas",PROCESSING:"Diproses",COMPLETED:"Selesai",CANCELLED:"Dibatalkan",PENDING_CONFIRMATION:"Menunggu konfirmasi"} as Record<string,string>)[order.status]??order.status}</b></div>
                  <div className={orderStyles.statusLine}><span>Status produk</span><b data-status={item.delivery_status}>{item.delivery_status==="PDF_SENT"?"PDF telah dikirim via WhatsApp":item.delivery_status==="ACCESS_CODE_SENT"?"Kode redeem dikirim via WhatsApp":item.delivery_status==="ACCESS_ACTIVE"?"Akses website aktif":item.delivery_status==="REDEEMED"?"Kode berhasil diredeem":item.delivery_status==="COMPLETED"?"Selesai":"Belum diverifikasi admin"}</b></div>
                  {item.delivery_type!=="PDF"&&Array.isArray(item.access_codes)&&item.access_codes[0]?.redeemed_at&&<div className={orderStyles.statusLine}><span>Masa aktif akses</span><b data-status="REDEEMED">Berakhir {new Date(item.access_codes[0].expires_at).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</b></div>}
                  {item.delivery_type!=="PDF"&&item.delivery_status==="ACCESS_CODE_SENT"&&(!Array.isArray(item.access_codes)||!item.access_codes[0]?.redeemed_at)&&<div className={orderStyles.statusLine}><span>Masa aktif</span><b>1 tahun sejak kode diredeem</b></div>}
                </div>
                <div className={orderStyles.orderActions}><span className={orderStyles.payment}>{item.category} · {item.quantity} item</span><StudentInvoiceDownload order={{...order,customer_name:order.customer_name??displayName,order_items:[item]}}/></div>
              </article>)}</div>}
            </section>)}
          </div>}
        </section>

        <div className="student-encouragement"><Sparkles size={17} /><p><strong>Ingat, progres bukan perlombaan.</strong> Konsisten belajar dan berani mencoba adalah pencapaian yang layak dirayakan.</p></div>
      </section>
    </main>
  );
}
