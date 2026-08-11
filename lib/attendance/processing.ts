import type { ProviderEvent } from "@/lib/attendance/providers";

export function buildDuplicateKey(deviceId: string, event: ProviderEvent) {
  return [
    deviceId.trim().toLowerCase(),
    event.machineUserId.trim().toLowerCase(),
    new Date(event.occurredAt).toISOString(),
    event.deviceEventReference?.trim().toLowerCase() ?? "no-reference",
    event.authenticationMethod.trim().toLowerCase(),
  ].join("|");
}

export type DailyPunch = {
  occurredAt: string;
  eventType: string;
  duplicate: boolean;
  verified: boolean;
};

export function summarizeDailyPunches(punches: readonly DailyPunch[]) {
  const eligible = punches
    .filter((punch) => !punch.duplicate && punch.verified)
    .toSorted((left, right) => left.occurredAt.localeCompare(right.occurredAt));

  return {
    firstIn: eligible.at(0)?.occurredAt ?? null,
    lastOut: eligible.length > 1 ? eligible.at(-1)?.occurredAt ?? null : null,
    intermediate: eligible.slice(1, -1),
    punchCount: eligible.length,
  };
}

export type OfflineAttendanceDecision = {
  markAbsent: false;
  status: "attendance_data_pending";
  shouldRecalculateAfterRecovery: true;
};

export function protectAttendanceDuringDeviceOutage(): OfflineAttendanceDecision {
  return {
    markAbsent: false,
    status: "attendance_data_pending",
    shouldRecalculateAfterRecovery: true,
  };
}
