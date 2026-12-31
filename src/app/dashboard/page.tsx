import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="site-shell" style={{ minHeight: "100vh", paddingTop: 48 }}>
      <Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span></Link>
      <section className="app-panel">
        <div className="eyebrow">STUDENT SPACE</div>
        <h1>Halo, {user.user_metadata.full_name ?? user.user_metadata.name ?? "Teman NAGALA"}.</h1>
        <p className="app-meta">Kamu berhasil masuk menggunakan {user.email}. Ruang belajar sedang kami siapkan.</p>
        <form className="signout-form" action="/auth/sign-out" method="post"><button className="button" type="submit">Keluar</button></form>
      </section>
    </main>
  );
}
