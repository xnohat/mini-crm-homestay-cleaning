import { supabaseAdmin } from "@/lib/supabase/server";
import { DEMO_PROPERTY_ID } from "@/lib/constants";
import { RoomStatusBadge } from "@/components/shared/status-badge";
import { NewRoomForm } from "./_components/new-room-form";
import { DeleteRoomButton } from "./_components/delete-room-button";
import { QrCell } from "./_components/qr-cell";

export const dynamic = "force-dynamic";

export default async function RoomsPage() {
  const sb = supabaseAdmin();
  const { data: rooms } = await sb
    .from("rooms")
    .select("*")
    .eq("property_id", DEMO_PROPERTY_ID)
    .order("name");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Quản lý phòng</h1>
          <p className="text-slate-500 text-sm">
            Tổng cộng {rooms?.length ?? 0} phòng
          </p>
        </div>
        <NewRoomForm />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3">Tên phòng</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Thời gian dọn ước tính</th>
              <th className="p-3">QR token</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {(rooms ?? []).map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3">
                  <RoomStatusBadge status={r.status} />
                </td>
                <td className="p-3 text-slate-600">
                  {r.default_clean_minutes} phút
                </td>
                <td className="p-3">
                  <QrCell token={r.qr_token} />
                </td>
                <td className="p-3 text-right">
                  <DeleteRoomButton id={r.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
