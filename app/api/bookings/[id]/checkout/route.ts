import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Check-out sớm — trigger BR-01 auto-create task
export async function POST(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const sb = supabaseAdmin();
  const now = new Date().toISOString();
  const { data, error } = await sb
    .from("bookings")
    .update({ status: "checked_out", actual_checkout_at: now })
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
