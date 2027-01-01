import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Users, ShoppingBag, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";
export const dynamic="force-dynamic";
const money=(v:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(v);
export default async function AdminCustomersPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/admin/customers");
 if(!isAdminEmail(user.email))redirect("/dashboard");
 const [{data:profiles,error:profileError},{data:orders,error:ordersError}]=await Promise.all([
  supabase.from("profiles").select("id,email,full_name,created_at").order("created_at",{ascending:false}),
  supabase.from("orders").select("user_id,amount,status,created_at").order("created_at",{ascending:false})
 ]);
 const customers=profiles??[];
 const allOrders=orders??[];
 const byUser=new Map<string,{count:number;spent:number;last:string|null}>();
 for(const order of allOrders){const current=byUser.get(order.user_id)??{count:0,spent:0,last:null};current.count++;if(["PAID","PROCESSING","COMPLETED"].includes(order.status))current.spent+=order.amount;if(!current.last||order.created_at>current.last)current.last=order.created_at;byUser.set(order.user_id,current);}
 const paidTotal=allOrders.filter(o=>["PAID","PROCESSING","COMPLETED"].includes(o.status)).reduce((s,o)=>s+o.amount,0);
 return <main className="site-shell admin-shell admin-customers-page">
  <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA"/><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{user.email?.slice(0,1).toUpperCase()??"A"}</span><span><strong>Administrator</strong><small>{user.email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
  <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15}/> Dashboard</Link><span>/</span><strong>Data pelanggan</strong></div>
  <section className="admin-page-heading"><div><div className="eyebrow">CUSTOMER DIRECTORY</div><h1>Data pelanggan.</h1><p>Daftar akun pelanggan beserta aktivitas dan ringkasan pembeliannya.</p></div></section>
  {(profileError||ordersError)&&<div className="admin-demo-alert"><strong>PERHATIAN</strong><span>{profileError?.message??ordersError?.message}</span></div>}
  <section className="admin-stats-grid"><article className="admin-stat"><span><Users size={18}/> Total pelanggan</span><strong>{customers.length}</strong><small>Akun yang terdaftar</small></article><article className="admin-stat"><span><ShoppingBag size={18}/> Total pesanan</span><strong>{allOrders.length}</strong><small>Seluruh transaksi tercatat</small></article><article className="admin-stat"><span><Wallet size={18}/> Nilai transaksi lunas</span><strong>{money(paidTotal)}</strong><small>Pesanan dibayar/diproses/selesai</small></article></section>
  <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Direktori pelanggan</h2><p>{customers.length} akun pelanggan terdaftar</p></div></div>
  {customers.length===0?<div className="admin-no-results">{profileError?"Data pelanggan belum dapat dimuat. Pastikan akun admin sudah diaktifkan.":"Belum ada profil pelanggan."}</div>:<div className="admin-customer-table-wrap"><table className="admin-customer-table"><thead><tr><th>Pelanggan</th><th>Bergabung</th><th>Pesanan</th><th>Total belanja</th><th>Pesanan terakhir</th></tr></thead><tbody>{customers.map(c=>{const stats=byUser.get(c.id)??{count:0,spent:0,last:null};return <tr key={c.id}><td><strong>{c.full_name||"Tanpa nama"}</strong><small>{c.email||"Email tidak tersedia"}</small></td><td>{new Date(c.created_at).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"})}</td><td><strong>{stats.count}</strong></td><td>{money(stats.spent)}</td><td>{stats.last?new Date(stats.last).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"Belum ada"}</td></tr>})}</tbody></table></div>}</section>
 </main>;
}
