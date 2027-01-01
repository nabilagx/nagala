import { CustomerCatalog } from "@/components/catalog/customer-catalog";
import { createClient } from "@/lib/supabase/server";
import { demoProducts } from "@/lib/catalog/demo-products";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_products").select("*").eq("active", true).order("created_at", { ascending: false });
  const products = (data?.length ? data : demoProducts) as typeof demoProducts;
  return <CustomerCatalog initialProducts={products} />;
}
