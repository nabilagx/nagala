import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {RedeemForm} from "@/components/catalog/redeem-form";
export const dynamic="force-dynamic";
export default async function RedeemPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/redeem");return <RedeemForm email={user.email??""}/>;}
