import type { Metadata } from "next";
import { AttendanceNav } from "@/components/attendance-nav";
import { RawEvents } from "@/components/attendance-operations";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Raw attendance events" };

export default function RawEventsPage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Attendance · Evidence & diagnostics" title="Raw and unmatched attendance" description="Review immutable device evidence, duplicate protection and machine identities that still need an employee mapping." /><AttendanceNav /><RawEvents /></main>;
}

