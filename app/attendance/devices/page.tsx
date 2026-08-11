import type { Metadata } from "next";
import { AttendanceNav } from "@/components/attendance-nav";
import { DeviceManagement } from "@/components/device-management";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Attendance devices" };

export default function AttendanceDevicesPage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Attendance · Device management" title="Central device registry" description="Monitor biometric terminals, synchronization health and capability-aware integrations across all branches." actions={<button className="button button-secondary" type="button">Integration settings</button>} /><AttendanceNav /><DeviceManagement /></main>;
}

