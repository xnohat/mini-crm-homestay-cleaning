import Link from "next/link";
import { Home, BedDouble, CalendarDays, ClipboardList, Users, Wallet, Smartphone } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/rooms", label: "Phòng", icon: BedDouble },
  { href: "/bookings", label: "Booking", icon: CalendarDays },
  { href: "/tasks", label: "Task dọn", icon: ClipboardList },
  { href: "/staff", label: "Nhân viên", icon: Users },
  { href: "/payroll", label: "Bảng lương", icon: Wallet },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr]">
      <aside className="bg-pink-600 text-pink-50 p-4 flex flex-col gap-1">
        <div className="px-2 py-3 mb-2">
          <div className="text-lg font-bold">🏠 Mini CRM</div>
          <div className="text-xs text-pink-200">Homestay Sunshine</div>
        </div>
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-pink-700 transition-colors"
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
        <div className="mt-auto space-y-2">
          <Link
            href="/cleaner"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs bg-pink-800 hover:bg-pink-900 text-pink-50"
          >
            <Smartphone className="w-4 h-4" />
            Mở Cleaner App
          </Link>
          <div className="px-3 py-2 text-xs text-pink-200">
            <div>Chị Lan (Owner)</div>
            <div>0900000001</div>
          </div>
        </div>
      </aside>
      <main className="overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-6">{children}</div>
      </main>
    </div>
  );
}
