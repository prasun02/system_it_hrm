export type DeviceStatus =
  | "Online"
  | "Offline"
  | "Connecting"
  | "Authentication Failed"
  | "Synchronization Error"
  | "Time Mismatch"
  | "Configuration Error"
  | "Disabled";

export type AttendanceDevice = {
  id: string;
  name: string;
  branch: string;
  location: string;
  group: string;
  zone: string;
  brand: string;
  model: string;
  serialNumber: string;
  connection: string;
  ip: string;
  port: number;
  integration: string;
  firmware: string;
  status: DeviceStatus;
  syncStatus: "Synced" | "Pending" | "Failed";
  lastSeen: string;
  lastAttendance: string;
  lastEmployeeSync: string;
  employeeCount: number;
  pendingEmployees: number;
  eventCount: number;
  timeDifferenceSeconds: number;
  storage: string;
  simulated: boolean;
  capabilities: {
    readEvents: boolean;
    employeeSync: boolean;
    faceSync: "Supported" | "Unsupported" | "Unknown";
    fingerprintSync: "Supported" | "Unsupported" | "Unknown";
    timeSync: boolean;
  };
};

export const attendanceDevices: AttendanceDevice[] = [
  {
    id: "DHA-FACE-01",
    name: "Dhaka Entrance Face Terminal",
    branch: "Dhaka Head Office",
    location: "Ground floor entrance",
    group: "HQ Entry",
    zone: "Main entrance",
    brand: "Simulation",
    model: "Hikvision-style Face Recognition",
    serialNumber: "DEMO-DHA-F01",
    connection: "Site-to-site VPN",
    ip: "10.21.1.41",
    port: 443,
    integration: "Simulated provider",
    firmware: "v3.20.1",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "18 seconds ago",
    lastAttendance: "11 Aug 2026, 11:36 AM",
    lastEmployeeSync: "11 Aug 2026, 10:58 AM",
    employeeCount: 100,
    pendingEmployees: 0,
    eventCount: 68,
    timeDifferenceSeconds: 2,
    storage: "18% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Supported", fingerprintSync: "Unsupported", timeSync: true },
  },
  {
    id: "DHA-FINGER-01",
    name: "Dhaka Staff Fingerprint Terminal",
    branch: "Dhaka Head Office",
    location: "Staff entrance",
    group: "HQ Entry",
    zone: "Staff entrance",
    brand: "Simulation",
    model: "Hikvision-style Fingerprint",
    serialNumber: "DEMO-DHA-P01",
    connection: "Private WAN",
    ip: "10.21.1.42",
    port: 8000,
    integration: "Simulated provider",
    firmware: "v3.5.0",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "31 seconds ago",
    lastAttendance: "11 Aug 2026, 11:34 AM",
    lastEmployeeSync: "11 Aug 2026, 10:58 AM",
    employeeCount: 100,
    pendingEmployees: 0,
    eventCount: 51,
    timeDifferenceSeconds: -1,
    storage: "24% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Unsupported", fingerprintSync: "Supported", timeSync: true },
  },
  {
    id: "BSL-FACE-01",
    name: "Barishal Branch Face Terminal",
    branch: "Barishal Branch",
    location: "Reception",
    group: "Branch Entry",
    zone: "Main entrance",
    brand: "Simulation",
    model: "Hikvision-style Face Recognition",
    serialNumber: "DEMO-BSL-F01",
    connection: "Secure gateway",
    ip: "10.31.1.20",
    port: 443,
    integration: "Simulated provider",
    firmware: "v3.20.1",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "42 seconds ago",
    lastAttendance: "11 Aug 2026, 11:32 AM",
    lastEmployeeSync: "11 Aug 2026, 10:51 AM",
    employeeCount: 24,
    pendingEmployees: 0,
    eventCount: 29,
    timeDifferenceSeconds: 4,
    storage: "12% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Supported", fingerprintSync: "Unknown", timeSync: true },
  },
  {
    id: "BSL-FINGER-01",
    name: "Barishal Branch Fingerprint Terminal",
    branch: "Barishal Branch",
    location: "Staff entrance",
    group: "Branch Entry",
    zone: "Staff entrance",
    brand: "Simulation",
    model: "Hikvision-style Fingerprint",
    serialNumber: "DEMO-BSL-P01",
    connection: "Simulated secure gateway",
    ip: "10.31.1.21",
    port: 443,
    integration: "Simulated provider",
    firmware: "DEMO-1.0",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "48 seconds ago",
    lastAttendance: "11 Aug 2026, 11:31 AM",
    lastEmployeeSync: "11 Aug 2026, 10:51 AM",
    employeeCount: 18,
    pendingEmployees: 0,
    eventCount: 24,
    timeDifferenceSeconds: 1,
    storage: "14% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Unsupported", fingerprintSync: "Supported", timeSync: true },
  },
  {
    id: "CTG-FACE-01",
    name: "Chattogram Branch Face Terminal",
    branch: "Chattogram Branch",
    location: "Front desk",
    group: "Branch Entry",
    zone: "Main entrance",
    brand: "Simulation",
    model: "Hikvision-style Face Recognition",
    serialNumber: "DEMO-CTG-F01",
    connection: "Site-to-site VPN",
    ip: "10.41.1.20",
    port: 443,
    integration: "Simulated provider",
    firmware: "v3.13.2",
    status: "Offline",
    syncStatus: "Pending",
    lastSeen: "10 Aug 2026, 4:42 PM",
    lastAttendance: "10 Aug 2026, 4:39 PM",
    lastEmployeeSync: "10 Aug 2026, 8:11 AM",
    employeeCount: 19,
    pendingEmployees: 2,
    eventCount: 0,
    timeDifferenceSeconds: 0,
    storage: "Unavailable",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Supported", fingerprintSync: "Unsupported", timeSync: true },
  },
  {
    id: "KHL-FACE-01",
    name: "Khulna Branch Face Recognition Terminal",
    branch: "Khulna Branch",
    location: "Main entrance",
    group: "Branch Entry",
    zone: "Main entrance",
    brand: "Simulation",
    model: "Hikvision-style Face Recognition",
    serialNumber: "DEMO-KHL-F01",
    connection: "Simulated secure gateway",
    ip: "10.51.1.20",
    port: 8080,
    integration: "Simulated provider",
    firmware: "DEMO-1.0",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "1 minute ago",
    lastAttendance: "11 Aug 2026, 11:29 AM",
    lastEmployeeSync: "11 Aug 2026, 10:44 AM",
    employeeCount: 18,
    pendingEmployees: 0,
    eventCount: 36,
    timeDifferenceSeconds: 3,
    storage: "34% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Supported", fingerprintSync: "Unsupported", timeSync: true },
  },
  {
    id: "RAJ-FINGER-01",
    name: "Rajshahi Branch Fingerprint Terminal",
    branch: "Rajshahi Branch",
    location: "Main entrance",
    group: "Branch Entry",
    zone: "Main entrance",
    brand: "Simulation",
    model: "Hikvision-style Fingerprint",
    serialNumber: "DEMO-RAJ-P01",
    connection: "Simulated secure gateway",
    ip: "10.61.1.20",
    port: 443,
    integration: "Simulated provider",
    firmware: "DEMO-1.0",
    status: "Online",
    syncStatus: "Synced",
    lastSeen: "52 seconds ago",
    lastAttendance: "11 Aug 2026, 11:27 AM",
    lastEmployeeSync: "11 Aug 2026, 10:40 AM",
    employeeCount: 10,
    pendingEmployees: 0,
    eventCount: 22,
    timeDifferenceSeconds: 2,
    storage: "11% used",
    simulated: true,
    capabilities: { readEvents: true, employeeSync: true, faceSync: "Unsupported", fingerprintSync: "Supported", timeSync: true },
  },
];

export type LiveAttendanceEvent = {
  id: string;
  time: string;
  employeeId: string;
  machineUserId: string;
  employee: string;
  initials: string;
  department: string;
  branch: string;
  homeBranch: string;
  device: string;
  method: "Face" | "Fingerprint" | "Card" | "PIN";
  eventType: "Check-in" | "Check-out";
  result: "Verified" | "Unmatched";
  source: "DEMO";
};

export const liveAttendanceEvents: LiveAttendanceEvent[] = [
  { id: "EVT-184", time: "11:36:12", employeeId: "SIT-0025", machineUserId: "2567", employee: "Rahim Ahmed", initials: "RA", department: "Operations", branch: "Dhaka Head Office", homeBranch: "Dhaka Head Office", device: "DHA-FACE-01", method: "Face", eventType: "Check-in", result: "Verified", source: "DEMO" },
  { id: "EVT-183", time: "11:34:42", employeeId: "SIT-0047", machineUserId: "4281", employee: "Karim Hasan", initials: "KH", department: "Technical Support", branch: "Barishal Branch", homeBranch: "Barishal Branch", device: "BSL-FINGER-01", method: "Fingerprint", eventType: "Check-in", result: "Verified", source: "DEMO" },
  { id: "EVT-182", time: "11:32:01", employeeId: "SIT-0051", machineUserId: "5110", employee: "Mitu Akter", initials: "MA", department: "Sales & Marketing", branch: "Chattogram Branch", homeBranch: "Chattogram Branch", device: "CTG-FACE-01", method: "Face", eventType: "Check-in", result: "Verified", source: "DEMO" },
  { id: "EVT-181", time: "11:28:17", employeeId: "SIT-0025", machineUserId: "2567", employee: "Rahim Ahmed", initials: "RA", department: "Operations", branch: "Barishal Branch", homeBranch: "Dhaka Head Office", device: "BSL-FACE-01", method: "Face", eventType: "Check-in", result: "Verified", source: "DEMO" },
  { id: "EVT-180", time: "11:25:09", employeeId: "—", machineUserId: "9072", employee: "Employee not mapped", initials: "?", department: "Unknown", branch: "Rajshahi Branch", homeBranch: "—", device: "RAJ-FINGER-01", method: "Fingerprint", eventType: "Check-in", result: "Unmatched", source: "DEMO" },
  { id: "EVT-179", time: "11:19:55", employeeId: "SIT-0012", machineUserId: "1202", employee: "Nabila Karim", initials: "NK", department: "Technical Support", branch: "Dhaka Head Office", homeBranch: "Dhaka Head Office", device: "DHA-FINGER-01", method: "Card", eventType: "Check-out", result: "Verified", source: "DEMO" },
];

export const branchAttendance = [
  { branch: "Dhaka Head Office", total: 45, present: 38, absent: 2, late: 3, leave: 2, duty: 2, missingPunch: 1, inOffice: 37, devicesOnline: 2, devicesOffline: 0, completeness: "Complete" },
  { branch: "Barishal Branch", total: 18, present: 15, absent: 1, late: 1, leave: 1, duty: 0, missingPunch: 0, inOffice: 14, devicesOnline: 2, devicesOffline: 0, completeness: "Complete" },
  { branch: "Chattogram Branch", total: 15, present: 12, absent: 0, late: 1, leave: 2, duty: 1, missingPunch: 2, inOffice: 11, devicesOnline: 0, devicesOffline: 1, completeness: "Device offline · data pending" },
  { branch: "Khulna Branch", total: 12, present: 9, absent: 1, late: 1, leave: 1, duty: 1, missingPunch: 0, inOffice: 8, devicesOnline: 1, devicesOffline: 0, completeness: "Complete" },
  { branch: "Rajshahi Branch", total: 10, present: 8, absent: 1, late: 1, leave: 0, duty: 0, missingPunch: 0, inOffice: 7, devicesOnline: 1, devicesOffline: 0, completeness: "Complete" },
];

export const employeeEnrollments = [
  { id: "SIT-0025", machineId: "2567", name: "Rahim Ahmed", branch: "Dhaka Head Office", face: "Registered", fingerprint: "Registered", card: "Not registered", assignedDevices: 3, pending: 0, status: "Synced", lastSync: "11 Aug, 10:58 AM" },
  { id: "SIT-0047", machineId: "4281", name: "Karim Hasan", branch: "Barishal Branch", face: "Registered", fingerprint: "Registered", card: "Registered", assignedDevices: 1, pending: 0, status: "Synced", lastSync: "11 Aug, 10:51 AM" },
  { id: "SIT-0051", machineId: "5110", name: "Mitu Akter", branch: "Chattogram Branch", face: "Registered", fingerprint: "Not registered", card: "Not registered", assignedDevices: 1, pending: 1, status: "Pending", lastSync: "10 Aug, 8:11 AM" },
  { id: "SIT-0062", machineId: "6204", name: "Farah Zaman", branch: "Dhaka Head Office", face: "Not registered", fingerprint: "Registered", card: "Registered", assignedDevices: 2, pending: 1, status: "Failed", lastSync: "11 Aug, 10:12 AM" },
];

export const integrationErrors = [
  { id: "ERR-1042", type: "Device Offline", device: "CTG-FACE-01", branch: "Chattogram Branch", occurred: "10 Aug, 4:44 PM", owner: "IT Administrator", status: "Open", note: "VPN heartbeat unavailable after three retries", severity: "Critical" },
  { id: "ERR-1041", type: "Pending Event Recovery", device: "CTG-FACE-01", branch: "Chattogram Branch", occurred: "11 Aug, 10:06 AM", owner: "System Administrator", status: "Investigating", note: "Seven simulated events await recovery processing", severity: "Warning" },
  { id: "ERR-1039", type: "Employee Not Found", device: "RAJ-FINGER-01", branch: "Rajshahi Branch", occurred: "11 Aug, 10:55 AM", owner: "HR Admin", status: "Open", note: "Machine user 9072 is not mapped", severity: "Warning" },
  { id: "ERR-1037", type: "Employee Sync Failed", device: "CTG-FACE-01", branch: "Chattogram Branch", occurred: "10 Aug, 8:13 AM", owner: "IT Administrator", status: "Open", note: "Two employee assignments remain queued", severity: "Warning" },
];

export const systemHealthCounters = [
  { key: "devices", label: "Total devices", value: "7", detail: "5 branches", tone: "navy" },
  { key: "online", label: "Online", value: "6", detail: "86% reporting", tone: "green" },
  { key: "offline", label: "Offline", value: "1", detail: "CTG-FACE-01", tone: "red" },
  { key: "sync", label: "Sync problems", value: "2", detail: "2 employees pending", tone: "amber" },
  { key: "raw", label: "Today's raw events", value: "184", detail: "Live device feed", tone: "blue" },
  { key: "processed", label: "Processed", value: "181", detail: "98.4% complete", tone: "green" },
  { key: "unmatched", label: "Unmatched", value: "2", detail: "Needs HR mapping", tone: "amber" },
  { key: "duplicate", label: "Duplicates", value: "1", detail: "Safely excluded", tone: "navy" },
] as const;
