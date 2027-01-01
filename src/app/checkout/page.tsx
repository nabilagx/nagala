import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "@/components/catalog/checkout-form";
import type { CatalogProduct } from "@/lib/catalog/demo-products";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const params = await searchParams;
  if (!params.product) redirect("/catalog");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/checkout?product=${params.product}`)}`);

  const { data } = await supabase.from("catalog_products").select("*").eq("id", params.product).eq("active", true).maybeSingle();
  if (!data) redirect("/catalog");
  const product = data as CatalogProduct;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const defaultName = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "");

  return <main className="site-shell checkout-shell">
    <header className="checkout-topbar">
      <Link href="/catalog" className="text-link"><ArrowLeft size={16} /> Kembali ke katalog</Link>
      <span className="checkout-step">NAGALA <b>·</b> CHECKOUT</span>
    </header>
    <section className="checkout-heading">
      <div className="eyebrow">EARLY ACCESS ORDER</div>
      <h1>Selesaikan pesananmu.</h1>
      <p>Pastikan produk dan kontak WhatsApp sudah benar sebelum melanjutkan ke admin.</p>
    </section>
    <section className="checkout-layout">
      <article className="checkout-product">
        <div className="checkout-product-icon"><ShoppingBag size={26} /></div>
        <span className="checkout-product-category">{product.category}</span>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
        <div className="checkout-product-price"><small>Harga produk</small><strong>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(product.price)}</strong></div>
        <div className="checkout-access">{product.access}</div>
      </article>
      <article className="checkout-panel">
        <div className="checkout-panel-heading"><span>INFORMASI PEMESAN</span><strong>Akun terhubung</strong></div>
        <p className="checkout-account">{user.email}</p>
        <CheckoutForm product={product} userId={user.id} defaultName={defaultName} whatsappNumber={whatsappNumber} />
      </article>
    </section>
    <p className="checkout-footnote">Dengan melanjutkan, kamu membuat pesanan Early Access. Admin akan memberikan instruksi pembayaran melalui WhatsApp. Bukti transfer dikirim langsung melalui chat WhatsApp.</p>
  </main>;
}
