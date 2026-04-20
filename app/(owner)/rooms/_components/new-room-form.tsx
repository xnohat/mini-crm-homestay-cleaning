"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function NewRoomForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [minutes, setMinutes] = useState(45);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, default_clean_minutes: minutes }),
    });
    setLoading(false);
    if (!res.ok) {
      alert("Lỗi: " + (await res.text()));
      return;
    }
    setName("");
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" />
        Thêm phòng
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="card p-4 flex gap-2 items-end">
      <div>
        <label className="text-xs text-slate-600 block mb-1">Tên phòng</label>
        <input
          className="input"
          placeholder="VD: Phòng 301"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
      </div>
      <div>
        <label className="text-xs text-slate-600 block mb-1">Phút dọn</label>
        <input
          type="number"
          className="input w-20"
          value={minutes}
          onChange={(e) => setMinutes(parseInt(e.target.value) || 45)}
          min={10}
          max={240}
        />
      </div>
      <button className="btn-primary" disabled={loading}>
        Lưu
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={() => setOpen(false)}
      >
        Huỷ
      </button>
    </form>
  );
}
