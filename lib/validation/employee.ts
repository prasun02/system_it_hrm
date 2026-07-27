import { z } from "zod";

export const employeeSchema = z.object({
  employeeNumber: z.string().trim().min(2).max(32),
  fullName: z.string().trim().min(2).max(160),
  preferredName: z.string().trim().max(80).optional(),
  workEmail: z.email().max(254),
  workPhone: z.string().trim().max(32).optional(),
  branchId: z.uuid(),
  departmentId: z.uuid(),
  designationId: z.uuid(),
  reportingManagerId: z.uuid().nullable().optional(),
  shiftId: z.uuid().nullable().optional(),
  employmentType: z.enum(["permanent", "contract", "intern", "temporary"]),
  joiningDate: z.iso.date(),
});

export type EmployeeInput = z.infer<typeof employeeSchema>;
