import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DEMO_PROPERTY_ID } from "@/lib/constants";

export async function GET() {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("bookings")
    .select("*, rooms!inner(name, property_id)")
    .eq("rooms.property_id", DEMO_PROPERTY_ID)
    .order("checkin_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

const createSchema = z.object({
  room_id: z.string().uuid(),
  guest_name: z.string().min(1),
  guest_phone: z.string().optional().nullable(),
  checkin_at: z.string(),
  checkout_at: z.string(),
  notes: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { checkin_at, checkout_at, room_id } = parsed.data;
  if (new Date(checkout_at) <= new Date(checkin_at)) {
    return NextResponse.json(
      { error: "checkout_at phải sau checkin_at" },
      { status: 400 }
    );
  }

  const sb = supabaseAdmin();

  // Kiểm tra xung đột (overlap) với booking khác của cùng phòng
  const { data: conflicts } = await sb
    .from("bookings")
    .select("id, guest_name, checkin_at, checkout_at")
    .eq("room_id", room_id)
    .neq("status", "cancelled")
    .lt("checkin_at", checkout_at)
    .gt("checkout_at", checkin_at);

  if (conflicts && conflicts.length > 0) {
    return NextResponse.json(
      { error: "Trùng lịch với booking khác", conflicts },
      { status: 409 }
    );
  }

  // Xác định status ban đầu dựa trên thời gian
  const now = new Date();
  let status: "upcoming" | "checked_in" | "checked_out" = "upcoming";
  if (new Date(checkout_at) < now) status = "checked_out";
  else if (new Date(checkin_at) < now) status = "checked_in";

  const { data, error } = await sb
    .from("bookings")
    .insert({ ...parsed.data, status })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
