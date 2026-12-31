import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";
import { AdminCatalogManager } from "@/components/admin/catalog-manager";

export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/catalog");
  if (!isAdminEmail(user.email)) redirect("/dashboard");
  return <AdminCatalogManager email={user.email ?? ""} />;
}
