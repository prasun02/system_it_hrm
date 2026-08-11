import type { Metadata } from "next";
import Link from "next/link";
import { AttendanceNav } from "@/components/attendance-nav";
import { AttendanceOverview } from "@/components/attendance-overview";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Attendance overview" };

export default function AttendancePage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Central attendance · Live as of 11:38 AM" title="Attendance command center" description="Monitor workforce attendance and device health across every branch from one trusted view." actions={<><button className="button button-secondary" type="button">11 Aug 2026</button><Link className="button button-primary" href="/attendance/live-monitor">Open live monitor</Link></>} /><AttendanceNav /><AttendanceOverview /></main>;
}

