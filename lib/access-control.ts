export const roles = [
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
] as const;

export type Permission = (typeof permissions)[number];

export const rolePermissions: Record<Role, readonly Permission[]> = {
  super_admin: permissions,
  management: [
    "employees.read",
    "employees.read_sensitive",
    "documents.read",
    "audit.read",
    "reports.read",
  ],
  hr_admin: [
    "employees.read",
    "employees.write",
    "employees.read_sensitive",
    "documents.read",
    "documents.write",
    "audit.read",
    "reports.read",
  ],
  payroll_officer: ["employees.read", "bank.read", "reports.read"],
  department_head: ["employees.read_team", "reports.read"],
  employee: ["employees.read_self", "documents.read"],
  attendance_operator: ["employees.read"],
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}
