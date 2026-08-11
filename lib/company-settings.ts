import { createClient } from "@supabase/supabase-js";

export type CompanySettings = {
  appName: string;
  companyName: string;
  companySlug: string;
  headOffice: string;
  country: string;
  currency: string;
  timezone: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logoPath: string | null;
  demoMode: boolean;
};

const demoPlaceholder = "Demo placeholder — configure in Company Settings";

export function fallbackCompanySettings(): CompanySettings {
  return {
    appName: process.env.NEXT_PUBLIC_APP_NAME || "System IT HRM",
    companyName: process.env.NEXT_PUBLIC_COMPANY_NAME || "System IT",
    companySlug: "system-it-demo",
    headOffice: "Dhaka Head Office",
    country: "Bangladesh",
    currency: "BDT",
    timezone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Dhaka",
    address: demoPlaceholder,
    phone: demoPlaceholder,
    email: demoPlaceholder,
    website: demoPlaceholder,
    logoPath: null,
    demoMode: process.env.DEMO_MODE !== "false",
  };
}

export async function getCompanySettings(): Promise<CompanySettings> {
  const fallback = fallbackCompanySettings();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return fallback;

  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase
    .from("companies")
    .select("name, slug, address, email, phone, website, logo_path, currency, timezone")
    .eq("slug", fallback.companySlug)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return fallback;
  return {
    ...fallback,
    companyName: data.name,
    companySlug: data.slug,
    address: data.address || fallback.address,
    email: data.email || fallback.email,
    phone: data.phone || fallback.phone,
    website: data.website || fallback.website,
    logoPath: data.logo_path,
    currency: data.currency,
    timezone: data.timezone,
  };
}
