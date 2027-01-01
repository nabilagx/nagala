import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CartCheckoutForm } from "@/components/catalog/cart-checkout-form";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Keranjang & Checkout | NAGALA Education" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const next = params.product ? "/checkout?product=" + encodeURIComponent(params.product) : "/checkout";
  if (!user) redirect("/login?next=" + encodeURIComponent(next));
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const { data: paymentMethods } = await supabase.from("payment_methods").select("id,name,account_number,account_name,icon_class,instructions").eq("active", true).order("sort_order").order("created_at");
  const defaultName = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "");
  return <main className="site-shell checkout-shell">
    <header className="checkout-topbar"><div style={{display:"flex",alignItems:"center",gap:16}}><Link href="/catalog" className="text-link"><ArrowLeft size={16}/> Kembali ke katalog</Link><Link href="/dashboard" className="text-link">Dashboard saya</Link></div><span className="checkout-step">NAGALA <b>·</b> CHECKOUT</span></header>
    <section className="checkout-heading"><div className="eyebrow">EARLY ACCESS ORDER</div><h1>Keranjang belanjamu.</h1><p>Periksa produk pilihanmu. Semua produk akan dibuat dalam satu nomor pesanan.</p></section>
    <CartCheckoutForm userId={user.id} email={user.email ?? ""} defaultName={defaultName} whatsappNumber={whatsappNumber} initialProductId={params.product} paymentMethods={paymentMethods ?? []}/>
    <p className="checkout-footnote">Admin akan memberikan instruksi pembayaran melalui WhatsApp. Bukti pembayaran bebas format—screenshot, foto struk, atau file—dapat dikirim langsung melalui chat.</p>
  </main>;
}
