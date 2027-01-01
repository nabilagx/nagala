export type CatalogCategory = "Tryout Online" | "PDF Latihan" | "Paket Bundel";

export type CatalogProduct = {
  id: string;
  name: string;
  category: CatalogCategory;
  description: string;
  price: number;
  badge: string;
  access: string;
  featured?: boolean;
  active: boolean;
  delivery_type?: "PDF" | "ACCESS";
};

export const demoProducts: CatalogProduct[] = [
  {
    id: "NG-TRY-001",
    name: "Tryout UTBK 2027 — Paket Perdana",
    category: "Tryout Online",
    delivery_type: "ACCESS",
    description: "Simulasi latihan UTBK dengan subtes terstruktur, timer, dan pembahasan yang disiapkan bertahap.",
    price: 7000,
    badge: "Paling diminati",
    access: "Akses online 1 tahun setelah redeem",
    featured: true,
    active: true,
  },
  {
    id: "NG-PDF-001",
    name: "Bank Soal Penalaran Umum",
    category: "PDF Latihan",
    delivery_type: "PDF",
    description: "Kumpulan latihan penalaran umum untuk membangun ketelitian dan strategi mengerjakan soal.",
    price: 9000,
    badge: "PDF digital",
    access: "Dikirim admin melalui WhatsApp",
    active: true,
  },
  {
    id: "NG-PDF-002",
    name: "Latihan Literasi Bahasa",
    category: "PDF Latihan",
    description: "Latihan memahami bacaan, menemukan gagasan utama, dan menarik kesimpulan dari teks.",
    price: 9000,
    badge: "PDF digital",
    access: "Dikirim admin melalui WhatsApp",
    active: true,
  },
  {
    id: "NG-BND-001",
    name: "Paket Persiapan UTBK",
    category: "Paket Bundel",
    delivery_type: "ACCESS",
    description: "Paket gabungan akses tryout online dan materi PDF pilihan untuk persiapan lebih terarah.",
    price: 19000,
    badge: "Paket hemat",
    access: "Detail akses dikonfirmasi admin",
    featured: true,
    active: true,
  },
];
