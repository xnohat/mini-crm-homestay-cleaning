import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DEMO_OWNER_ID } from "@/lib/constants";

const schema = z.object({ reason: z.string().min(1) });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const sb = supabaseAdmin();
  const { error } = await sb
    .from("cleaning_tasks")
    .update({
      status: "rejected",
      rejection_reason: parsed.data.reason,
      reviewed_by: DEMO_OWNER_ID,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
