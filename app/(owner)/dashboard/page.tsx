import { supabaseAdmin } from "@/lib/supabase/server";
import { DEMO_PROPERTY_ID } from "@/lib/constants";
import { fmtDateTime, fmtVnd } from "@/lib/utils/format";
import {
  PriorityBadge,
  RoomStatusBadge,
  TaskStatusBadge,
} from "@/components/shared/status-badge";
import Link from "next/link";
import { AlertTriangle, BedDouble, ClipboardList, Wallet } from "lucide-react";
import { GanttView } from "./_components/gantt-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sb = supabaseAdmin();

  const [roomsRes, tasksRes, bookingsRes, wagesRes] = await Promise.all([
    sb.from("rooms").select("*").eq("property_id", DEMO_PROPERTY_ID).order("name"),
    sb
      .from("cleaning_tasks")
      .select("*, rooms!inner(name, property_id), assignee:app_users!cleaning_tasks_assigned_to_fkey(full_name)")
      .eq("rooms.property_id", DEMO_PROPERTY_ID)
      .in("status", ["pending", "assigned", "in_progress", "pending_review"])
      .order("due_before"),
    sb
      .from("bookings")
      .select("*, rooms!inner(name, property_id)")
      .eq("rooms.property_id", DEMO_PROPERTY_ID)
      .gte("checkout_at", new Date(Date.now() - 3 * 86400_000).toISOString())
      .lte("checkin_at", new Date(Date.now() + 7 * 86400_000).toISOString()),
    sb
      .from("wage_entries")
      .select("total_amount, computed_at")
      .gte("computed_at", new Date(Date.now() - 30 * 86400_000).toISOString()),
  ]);

  const rooms = roomsRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const bookings = bookingsRes.data ?? [];
  const wages = wagesRes.data ?? [];

  const criticalTasks = tasks.filter((t) => t.priority === "critical");
  const pendingReview = tasks.filter((t) => t.status === "pending_review");
  const wageThisMonth = wages.reduce((s, w) => s + Number(w.total_amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-slate-500 text-sm">
          Tổng quan homestay — cập nhật lúc {fmtDateTime(new Date().toISOString())}
        </p>
      </div>

      {criticalTasks.length > 0 && (
        <div className="pulse-red rounded-lg border border-red-300 p-4 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-700 shrink-0" />
          <div>
            <div className="font-semibold text-red-900">
              ⚠️ {criticalTasks.length} phòng nguy cơ SÓT — deadline &lt; 2h
            </div>
            <ul className="mt-1 text-sm text-red-800">
              {criticalTasks.map((t) => (
                <li key={t.id}>
                  • {/* @ts-expect-error supabase join */}
                  {t.rooms.name} — deadline {fmtDateTime(t.due_before)}
                  {!t.assigned_to && " — CHƯA ASSIGN"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          label="Tổng số phòng"
          value={rooms.length.toString()}
          sub={`${rooms.filter((r) => r.status === "available").length} sẵn sàng`}
        />
        <StatCard
          icon={<ClipboardList className="w-5 h-5" />}
          label="Task đang mở"
          value={tasks.length.toString()}
          sub={`${criticalTasks.length} khẩn cấp`}
          tone={criticalTasks.length > 0 ? "red" : undefined}
        />
        <StatCard
          icon={<ClipboardList className="w-5 h-5" />}
          label="Chờ duyệt"
          value={pendingReview.length.toString()}
          sub="cần review ảnh"
          tone={pendingReview.length > 0 ? "purple" : undefined}
        />
        <StatCard
          icon={<Wallet className="w-5 h-5" />}
          label="Lương 30 ngày"
          value={fmtVnd(wageThisMonth)}
          sub={`${wages.length} task`}
        />
      </div>

      {/* Timeline Gantt */}
      <div className="card p-4">
        <h2 className="font-semibold mb-3">Lịch phòng × ngày (7 ngày tới)</h2>
        <GanttView rooms={rooms} bookings={bookings} />
      </div>

      {/* Tasks cần xử lý */}
      <div className="card p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Task đang mở</h2>
          <Link href="/tasks" className="text-sm text-brand-600 hover:underline">
            Xem tất cả →
          </Link>
        </div>
        {tasks.length === 0 ? (
          <p className="text-slate-500 text-sm">Không có task nào. 🎉</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b">
              <tr>
                <th className="py-2">Phòng</th>
                <th>Trạng thái</th>
                <th>Ưu tiên</th>
                <th>Deadline</th>
                <th>Người dọn</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tasks.slice(0, 8).map((t) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="py-2 font-medium">
                    {/* @ts-expect-error supabase join */}
                    {t.rooms.name}
                  </td>
                  <td>
                    <TaskStatusBadge status={t.status} />
                  </td>
                  <td>
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="text-slate-600">{fmtDateTime(t.due_before)}</td>
                  <td className="text-slate-600">
                    {/* @ts-expect-error */}
                    {t.assignee?.full_name ?? <span className="text-red-600">Chưa gán</span>}
                  </td>
                  <td>
                    <Link
                      href={`/tasks/${t.id}`}
                      className="text-brand-600 hover:underline text-xs"
                    >
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Rooms grid */}
      <div className="card p-4">
        <h2 className="font-semibold mb-3">Trạng thái phòng</h2>
        <div className="grid grid-cols-4 gap-3">
          {rooms.map((r) => (
            <div key={r.id} className="border rounded-md p-3 flex flex-col gap-1">
              <div className="font-medium">{r.name}</div>
              <RoomStatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone?: "red" | "purple";
}) {
  const toneClass =
    tone === "red"
      ? "border-red-200 bg-red-50"
      : tone === "purple"
      ? "border-purple-200 bg-purple-50"
      : "";
  return (
    <div className={`card p-4 ${toneClass}`}>
      <div className="flex items-center gap-2 text-slate-500 text-sm">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}
