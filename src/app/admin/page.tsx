import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) redirect("/dashboard");

  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link>
      <section className="app-panel">
        <div className="eyebrow">ADMIN SPACE</div>
        <h1>Selamat datang, Admin.</h1>
        <p className="app-meta">Akun terverifikasi: {user.email}. Fondasi dashboard admin NAGALA sudah siap dikembangkan.</p>
        <form className="signout-form" action="/auth/sign-out" method="post"><button className="button" type="submit">Keluar</button></form>
      </section>
    </main>
  );
}
