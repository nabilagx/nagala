import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";
import { AdminVouchersManager } from "@/components/admin/vouchers-manager";
export const dynamic="force-dynamic";
export default async function AdminVouchersPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/admin/vouchers");
 if(!isAdminEmail(user.email))redirect("/dashboard");
 return <AdminVouchersManager email={user.email??""}/>;
}
