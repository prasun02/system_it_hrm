import type { Metadata } from "next";
import { AttendanceNav } from "@/components/attendance-nav";
import { EmployeeEnrollment } from "@/components/attendance-operations";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Attendance enrollment" };

export default function EnrollmentPage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Attendance · Employee enrollment" title="One identity across every device" description="Map permanent HRM employee IDs to machine identities, biometric registration and branch assignments without duplicating people." actions={<button className="button button-primary" type="button">Bulk sync employees</button>} /><AttendanceNav /><EmployeeEnrollment /></main>;
}

