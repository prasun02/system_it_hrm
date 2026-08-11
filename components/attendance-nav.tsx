"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/attendance", label: "Overview" },
  { href: "/attendance/devices", label: "Device management" },
  { href: "/attendance/live-monitor", label: "Live monitor" },
  { href: "/attendance/enrollment", label: "Employee enrollment" },
  { href: "/attendance/raw-events", label: "Raw & unmatched" },
  { href: "/attendance/errors", label: "Integration errors" },
];

export function AttendanceNav() {
  const pathname = usePathname();

  return (
    <nav className="attendance-nav" aria-label="Attendance module">
      {items.map((item) => {
        const active = item.href === "/attendance" ? pathname === item.href : pathname.startsWith(item.href);
        return <Link className={active ? "active" : ""} href={item.href} key={item.href}>{item.label}</Link>;
      })}
    </nav>
  );
}

