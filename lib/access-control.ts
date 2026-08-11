export const roles = [
  "SYSTEM_ADMIN",
  "super_admin",
  "management",
  "hr_admin",
  "payroll_officer",
  "department_head",
  "employee",
  "attendance_operator",
] as const;

export type Role = (typeof roles)[number];

export const permissions = [
  "company.manage",
  "employees.read",
  "employees.write",
  "employees.read_sensitive",
  "employees.read_team",
  "employees.read_self",
  "documents.read",
  "documents.write",
  "bank.read",
  "roles.manage",
  "audit.read",
  "reports.read",
  "VIEW_ATTENDANCE_DEVICES",
  "ADD_ATTENDANCE_DEVICE",
  "EDIT_ATTENDANCE_DEVICE",
  "DELETE_ATTENDANCE_DEVICE",
  "SYNC_EMPLOYEE_DEVICE",
  "VIEW_RAW_ATTENDANCE",
  "PROCESS_ATTENDANCE",
  "CORRECT_ATTENDANCE",
  "VIEW_DEVICE_ERRORS",
  "MANAGE_DEVICE_INTEGRATION",
  "VIEW_DEVICE_CREDENTIALS",
  "DEMO_CONTROL",
] as const;

export type Permission = (typeof permissions)[number];

export const rolePermissions: Record<Role, readonly Permission[]> = {
  SYSTEM_ADMIN: permissions,
  super_admin: permissions,
  management: [
    "employees.read",
    "employees.read_sensitive",
    "documents.read",
    "audit.read",
    "reports.read",
    "VIEW_ATTENDANCE_DEVICES",
    "VIEW_RAW_ATTENDANCE",
    "VIEW_DEVICE_ERRORS",
  ],
  hr_admin: [
    "employees.read",
    "employees.write",
    "employees.read_sensitive",
    "documents.read",
    "documents.write",
    "audit.read",
    "reports.read",
    "VIEW_ATTENDANCE_DEVICES",
    "SYNC_EMPLOYEE_DEVICE",
    "VIEW_RAW_ATTENDANCE",
    "PROCESS_ATTENDANCE",
    "CORRECT_ATTENDANCE",
    "VIEW_DEVICE_ERRORS",
  ],
  payroll_officer: ["employees.read", "bank.read", "reports.read"],
  department_head: ["employees.read_team", "reports.read"],
  employee: ["employees.read_self", "documents.read"],
  attendance_operator: [
    "employees.read",
    "VIEW_ATTENDANCE_DEVICES",
    "VIEW_RAW_ATTENDANCE",
    "PROCESS_ATTENDANCE",
    "VIEW_DEVICE_ERRORS",
  ],
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}
