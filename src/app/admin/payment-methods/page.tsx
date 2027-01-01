import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";
import { AdminPaymentMethodsManager } from "@/components/admin/payment-methods-manager";
export const dynamic="force-dynamic";
export default async function AdminPaymentMethodsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/admin/payment-methods");
 if(!isAdminEmail(user.email))redirect("/dashboard");
 return <AdminPaymentMethodsManager email={user.email??""}/>;
}