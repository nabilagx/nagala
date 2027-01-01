"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CatalogProduct } from "@/lib/catalog/demo-products";

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function CheckoutForm({ product, userId, defaultName, whatsappNumber }: {
  product: CatalogProduct;
  userId: string;
  defaultName: string;
  whatsappNumber: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) {
      setError("Masukkan nomor WhatsApp aktif dengan format yang benar.");
      setLoading(false);
      return;
    }
    if (!whatsappNumber) {
      setError("Kontak WhatsApp admin belum dikonfigurasi. Silakan hubungi NAGALA melalui halaman bantuan.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        product_id: product.id,
        product_name: product.name,
        customer_name: name.trim(),
        customer_phone: digits,
        amount: product.price,
        status: "WAITING_PAYMENT",
      })
      .select("id")
      .single();

    if (insertError || !data) {
      setError("Pesanan belum berhasil dibuat. Coba lagi beberapa saat.");
      setLoading(false);
      return;
    }

    const message = [
      "Halo Admin NAGALA, saya ingin melanjutkan pesanan Early Access.",
      "",
      `Nomor pesanan: ${data.id}`,
      `Nama: ${name.trim()}`,
      `WhatsApp pembeli: ${digits}`,
      `Produk: ${product.name}`,
      `Total: ${rupiah(product.price)}`,
      "",
      "Mohon kirimkan instruksi pembayaran. Setelah transfer, saya akan mengirimkan bukti pembayaran di chat ini.",
    ].join("\n");
    const url = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
    window.location.assign(url);
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <label className="checkout-field">Nama lengkap
        <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={120} placeholder="Nama sesuai identitas" />
      </label>
      <label className="checkout-field">Nomor WhatsApp aktif
        <input value={phone} onChange={(event) => setPhone(event.target.value)} required inputMode="tel" placeholder="Contoh: 08xxxxxxxxxx" />
        <small>Admin akan menghubungi nomor ini jika diperlukan.</small>
      </label>
      <div className="checkout-total"><span>Total pesanan</span><strong>{rupiah(product.price)}</strong></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button type="submit" className="button button-primary checkout-submit" disabled={loading}>
        {loading ? "Membuat pesanan..." : <>Lanjutkan ke WhatsApp <MessageCircle size={17} /></>}
      </button>
      <p className="checkout-privacy"><ShieldCheck size={15} /> Pesanan tersimpan di akunmu. Pembayaran diverifikasi manual oleh admin.</p>
      <button type="button" className="checkout-back" onClick={() => router.push("/catalog")}><ArrowLeft size={15} /> Kembali ke katalog</button>
    </form>
  );
}
