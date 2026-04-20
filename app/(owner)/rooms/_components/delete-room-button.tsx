"use client";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useState } from "react";

export function DeleteRoomButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function del() {
    if (!confirm("Xoá phòng này? Mọi booking/task sẽ bị xoá theo.")) return;
    setLoading(true);
    const res = await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      alert("Lỗi: " + (await res.text()));
      return;
    }
    router.refresh();
  }

  return (
    <button
      onClick={del}
      disabled={loading}
      className="text-red-600 hover:bg-red-50 p-1.5 rounded"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
