import type { Metadata } from "next";
import { AttendanceNav } from "@/components/attendance-nav";
import { IntegrationErrorCenter } from "@/components/attendance-operations";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Attendance integration errors" };

export default function IntegrationErrorsPage() {
  return <main className="page attendance-page"><PageHeader eyebrow="Attendance · Integration errors" title="Integration error center" description="Retry, assign and resolve device, identity and event-processing problems with a complete operational trail." actions={<button className="button button-secondary" type="button">Export error log</button>} /><AttendanceNav /><IntegrationErrorCenter /></main>;
}

