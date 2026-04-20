import { supabaseAdmin } from "@/lib/supabase/server";
import { DEMO_PROPERTY_ID } from "@/lib/constants";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { fmtDateTime } from "@/lib/utils/format";
import { NewBookingForm } from "./_components/new-booking-form";
import { CheckoutButton } from "./_components/checkout-button";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const sb = supabaseAdmin();
  const [bookingsRes, roomsRes] = await Promise.all([
    sb
      .from("bookings")
      .select("*, rooms!inner(name, property_id)")
      .eq("rooms.property_id", DEMO_PROPERTY_ID)
      .order("checkin_at", { ascending: false }),
    sb.from("rooms").select("id, name").eq("property_id", DEMO_PROPERTY_ID).order("name"),
  ]);

  const bookings = bookingsRes.data ?? [];
  const rooms = roomsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Booking</h1>
          <p className="text-slate-500 text-sm">
            {bookings.length} booking gần đây
          </p>
        </div>
        <NewBookingForm rooms={rooms} />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3">Phòng</th>
              <th className="p-3">Khách</th>
              <th className="p-3">Check-in</th>
              <th className="p-3">Check-out</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Ghi chú</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="p-3 font-medium">
                  {/* @ts-expect-error */}
                  {b.rooms.name}
                </td>
                <td className="p-3">
                  <div>{b.guest_name}</div>
                  <div className="text-xs text-slate-500">{b.guest_phone}</div>
                </td>
                <td className="p-3 text-slate-600">
                  {fmtDateTime(b.checkin_at)}
                </td>
                <td className="p-3 text-slate-600">
                  {fmtDateTime(b.checkout_at)}
                </td>
                <td className="p-3">
                  <BookingStatusBadge status={b.status} />
                </td>
                <td className="p-3 text-slate-500 text-xs max-w-[200px] truncate">
                  {b.notes}
                </td>
                <td className="p-3 text-right">
                  {b.status !== "checked_out" && b.status !== "cancelled" && (
                    <CheckoutButton id={b.id} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
