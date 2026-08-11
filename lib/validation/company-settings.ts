import { z } from "zod";

export const companySettingsSchema = z.object({
  company_name: z.string().trim().min(2).max(180),
  registration_number: z.string().trim().max(80),
  company_email: z.union([z.literal(""), z.email().max(254)]),
  company_phone: z.string().trim().max(32),
  address: z.string().trim().max(500),
  website: z.union([z.literal(""), z.url().max(240)]),
  country: z.literal("Bangladesh"),
  timezone: z.literal("Asia/Dhaka"),
  office_opens: z.string().regex(/^\d{2}:\d{2}$/),
  office_closes: z.string().regex(/^\d{2}:\d{2}$/),
  late_grace: z.coerce.number().int().min(0).max(120),
  weekly_holiday: z.enum(["friday", "friday-saturday"]),
  probation: z.coerce.number().int().min(1).max(24),
  employee_id_format: z.string().trim().min(3).max(40),
  document_format: z.string().trim().min(3).max(40),
  currency: z.enum(["BDT", "USD"]),
});
