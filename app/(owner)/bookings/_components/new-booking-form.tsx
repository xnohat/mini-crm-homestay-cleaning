"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

type Room = { id: string; name: string };

export function NewBookingForm({ rooms }: { rooms: Room[] }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    room_id: rooms[0]?.id ?? "",
    guest_name: "",
    guest_phone: "",
    checkin_at: defaultLocal(0),
    checkout_at: defaultLocal(1),
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        checkin_at: new Date(form.checkin_at).toISOString(),
        checkout_at: new Date(form.checkout_at).toISOString(),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Unknown" }));
      alert(
        "Lỗi: " +
          (typeof err.error === "string" ? err.error : JSON.stringify(err))
      );
      return;
    }
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" />
        Thêm booking
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="card p-4 w-full max-w-md grid grid-cols-2 gap-3"
    >
      <div className="col-span-2">
        <Label>Phòng</Label>
        <select
          className="input"
          value={form.room_id}
          onChange={(e) => setForm({ ...form, room_id: e.target.value })}
          required
        >
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label>Tên khách</Label>
        <input
          className="input"
          value={form.guest_name}
          onChange={(e) => setForm({ ...form, guest_name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label>SĐT</Label>
        <input
          className="input"
          value={form.guest_phone}
          onChange={(e) => setForm({ ...form, guest_phone: e.target.value })}
        />
      </div>
      <div>
        <Label>Check-in</Label>
        <input
          type="datetime-local"
          className="input"
          value={form.checkin_at}
          onChange={(e) => setForm({ ...form, checkin_at: e.target.value })}
          required
        />
      </div>
      <div>
        <Label>Check-out</Label>
        <input
          type="datetime-local"
          className="input"
          value={form.checkout_at}
          onChange={(e) => setForm({ ...form, checkout_at: e.target.value })}
          required
        />
      </div>
      <div className="col-span-2">
        <Label>Ghi chú</Label>
        <input
          className="input"
          placeholder="VD: có thú cưng, khách VIP…"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>
      <div className="col-span-2 flex gap-2 justify-end">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setOpen(false)}
        >
          Huỷ
        </button>
        <button className="btn-primary" disabled={loading}>
          {loading ? "Đang lưu…" : "Lưu booking"}
        </button>
      </div>
    </form>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-xs text-slate-600 block mb-1">{children}</label>;
}

function defaultLocal(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setMinutes(0, 0, 0);
  d.setHours(14);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
