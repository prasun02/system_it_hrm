import type { Metadata } from "next";
import { AttendanceNav } from "@/components/attendance-nav";
import { LiveMonitor } from "@/components/attendance-operations";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Live attendance monitor" };

export default function LiveMonitorPage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Attendance · Live monitor" title="Live attendance events" description="Follow verified, cross-branch and unmatched device events as the central integration service receives them." actions={<button className="button button-secondary" type="button">Pause display</button>} /><AttendanceNav /><LiveMonitor /></main>;
}

