export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type EmploymentStatus =
  | "active"
  | "probation"
  | "on_leave"
  | "suspended"
  | "resigned"
  | "terminated";

export type VerificationStatus = "pending" | "verified" | "rejected" | "expired";

export interface Company {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  currency: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface EmployeeProfile {
  id: string;
  company_id: string;
  auth_user_id: string | null;
  employee_number: string;
  full_name: string;
  preferred_name: string | null;
  work_email: string;
  work_phone: string | null;
  branch_id: string;
  department_id: string;
  designation_id: string;
  reporting_manager_id: string | null;
  shift_id: string | null;
  employment_status: EmploymentStatus;
  joining_date: string;
  profile_completion: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface EmployeeDocument {
  id: string;
  company_id: string;
  employee_id: string;
  document_type: string;
  document_number: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  storage_path: string;
  verification_status: VerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  remarks: string | null;
  created_at: string;
  deleted_at: string | null;
}

export interface AuditLog {
  id: number;
  company_id: string;
  actor_user_id: string | null;
  action: string;
  module: string;
  record_id: string | null;
  previous_value: Json | null;
  new_value: Json | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}
