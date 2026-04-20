"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";

export function CheckoutButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function checkout() {
    if (!confirm("Check-out khách này ngay? Task dọn phòng sẽ được tạo tự động.")) return;
    setLoading(true);
    const res = await fetch(`/api/bookings/${id}/checkout`, { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      alert("Lỗi: " + (await res.text()));
      return;
    }
    router.refresh();
  }

  return (
    <button
      onClick={checkout}
      disabled={loading}
      className="btn-secondary text-xs h-7"
    >
      <LogOut className="w-3 h-3" />
      Check-out
    </button>
  );
}
