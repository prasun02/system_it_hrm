export type AttendanceCapability =
  | "read_events"
  | "employee_sync"
  | "face_sync"
  | "fingerprint_sync"
  | "time_sync";

export type CapabilityState = "supported" | "unsupported" | "unknown";

export type ProviderCapabilities = Record<AttendanceCapability, CapabilityState>;

export type DeviceConnection = {
  deviceId: string;
  endpoint: string;
  credentialReference: string;
  timeoutMs: number;
};

export type ProviderEvent = {
  deviceEventReference?: string;
  machineUserId: string;
  occurredAt: string;
  authenticationMethod: string;
  eventType: string;
  verificationResult: string;
  payload: Readonly<Record<string, unknown>>;
};

export type EmployeeSyncRequest = {
  employeeId: string;
  machineUserId: string;
  displayName: string;
  validFrom?: string;
  validUntil?: string;
};

export interface AttendanceProvider {
  readonly key: string;
  capabilities(connection: DeviceConnection): Promise<ProviderCapabilities>;
  readEvents(connection: DeviceConnection, cursor?: string): Promise<readonly ProviderEvent[]>;
  syncEmployee(connection: DeviceConnection, request: EmployeeSyncRequest): Promise<{ commandReference: string }>;
  removeEmployee(connection: DeviceConnection, machineUserId: string): Promise<{ commandReference: string }>;
  readDeviceTime(connection: DeviceConnection): Promise<string>;
}

export class UnsupportedCapabilityError extends Error {
  constructor(capability: AttendanceCapability, provider: string) {
    super(`${provider} does not support ${capability} for this device configuration.`);
    this.name = "UnsupportedCapabilityError";
  }
}

export function requireCapability(
  capabilities: ProviderCapabilities,
  capability: AttendanceCapability,
  provider: string,
) {
  if (capabilities[capability] !== "supported") {
    throw new UnsupportedCapabilityError(capability, provider);
  }
}

export class AttendanceProviderRegistry {
  private readonly providers = new Map<string, AttendanceProvider>();

  register(provider: AttendanceProvider) {
    if (this.providers.has(provider.key)) {
      throw new Error(`Attendance provider ${provider.key} is already registered.`);
    }
    this.providers.set(provider.key, provider);
  }

  get(key: string) {
    const provider = this.providers.get(key);
    if (!provider) throw new Error(`Attendance provider ${key} is not configured.`);
    return provider;
  }
}

// Concrete Hikvision, CSV, middleware, and future-brand adapters implement this
// contract. Credential references are resolved only by the trusted integration
// service; device passwords never pass through the HRM browser.

