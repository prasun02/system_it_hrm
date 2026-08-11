import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { SettingsForm } from "@/components/settings-form";
import { getCompanySettings } from "@/lib/company-settings";

export const metadata: Metadata = {
  title: "Company settings",
};

export default async function SettingsPage() {
  const company = await getCompanySettings();
  return (
    <main className="page">
      <PageHeader
        eyebrow="System administration"
        title="Company settings"
        description="Configure organization-wide identity, working rules and record conventions."
      />
      <div className="settings-layout">
        <aside className="settings-nav">
          <a className="active" href="#company">Company profile</a>
          <a href="#company">Branches</a>
          <a href="#company">Departments</a>
          <a href="#company">Designations</a>
          <a href="#company">Roles & permissions</a>
          <a href="#company">Document storage</a>
          <a href="#company">Audit & security</a>
        </aside>
        <SettingsForm company={company} />
      </div>
    </main>
  );
}
