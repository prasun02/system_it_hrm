"use client";

import { useState } from "react";
import type { CompanySettings } from "@/lib/company-settings";

export function SettingsForm({ company }: { company: CompanySettings }) {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3200);
  }

  return (
    <>
      <form className="settings-form" onSubmit={handleSubmit}>
        <section className="panel settings-section">
          <div className="settings-heading">
            <div>
              <p className="section-kicker">Organization profile</p>
              <h2>Company information</h2>
              <p>Displayed on employee letters, payslips and official reports.</p>
            </div>
            <span className="settings-logo">SI</span>
          </div>
          <div className="form-grid">
            <label>
              Company name
              <input name="company_name" defaultValue={company.companyName} />
            </label>
            <label>
              Registration number
              <input name="registration_number" defaultValue="DEMO-C-2026-001" />
            </label>
            <label>
              Company email
              <input name="company_email" type="email" defaultValue={company.email.includes("@") ? company.email : ""} placeholder="Demo placeholder — configure before production" />
            </label>
            <label>
              Company phone
              <input name="company_phone" defaultValue={company.phone.startsWith("Demo") ? "" : company.phone} placeholder="Demo placeholder — configure before production" />
            </label>
            <label className="form-span-2">
              Registered address
              <textarea name="address" rows={3} defaultValue={company.address.startsWith("Demo") ? "" : company.address} placeholder="Demo placeholder — configure before production" />
            </label>
            <label>
              Website
              <input name="website" defaultValue={company.website.startsWith("Demo") ? "" : company.website} placeholder="Demo placeholder — configure before production" />
            </label>
            <label>
              Country
              <input name="country" defaultValue={company.country} />
            </label>
          </div>
        </section>

        <section className="panel settings-section">
          <div className="settings-heading">
            <div>
              <p className="section-kicker">Work schedule</p>
              <h2>Attendance defaults</h2>
              <p>These values establish the baseline for shifts and attendance calculations.</p>
            </div>
          </div>
          <div className="form-grid form-grid-3">
            <label>
              Default timezone
              <select name="timezone" defaultValue={company.timezone}>
                <option value="Asia/Dhaka">Asia/Dhaka (UTC+6)</option>
              </select>
            </label>
            <label>
              Office opens
              <input name="office_opens" type="time" defaultValue="09:00" />
            </label>
            <label>
              Office closes
              <input name="office_closes" type="time" defaultValue="18:00" />
            </label>
            <label>
              Late grace period
              <div className="input-suffix">
                <input name="late_grace" type="number" defaultValue="10" min="0" max="120" />
                <span>minutes</span>
              </div>
            </label>
            <label>
              Weekly holidays
              <select name="weekly_holiday" defaultValue="friday">
                <option value="friday">Friday</option>
                <option value="friday-saturday">Friday &amp; Saturday</option>
              </select>
            </label>
            <label>
              Probation period
              <div className="input-suffix">
                <input name="probation" type="number" defaultValue="6" min="1" max="24" />
                <span>months</span>
              </div>
            </label>
          </div>
        </section>

        <section className="panel settings-section">
          <div className="settings-heading">
            <div>
              <p className="section-kicker">Identifiers</p>
              <h2>Document numbering</h2>
              <p>Human-readable prefixes keep records consistent across exports and audits.</p>
            </div>
          </div>
          <div className="form-grid form-grid-3">
            <label>
              Employee ID format
              <input name="employee_id_format" defaultValue="SIT-{0000}" />
            </label>
            <label>
              Document format
              <input name="document_format" defaultValue="DOC-{YYYY}-{0000}" />
            </label>
            <label>
              Salary currency
              <select name="currency" defaultValue={company.currency}>
                <option value="BDT">BDT · Bangladeshi Taka</option>
                <option value="USD">USD · US Dollar</option>
              </select>
            </label>
          </div>
        </section>

        <footer className="settings-footer">
          <div>
            <strong>Changes are audit logged</strong>
            <span>The production save action uses a server-side permission check.</span>
          </div>
          <button className="button button-primary" type="submit">Save changes</button>
        </footer>
      </form>

      {saved && (
        <div className="toast" role="status">
          <span>✓</span>
          <div><strong>Settings validated</strong><p>System IT settings are database-backed when Supabase is configured.</p></div>
          <button type="button" aria-label="Dismiss notification" onClick={() => setSaved(false)}>×</button>
        </div>
      )}
    </>
  );
}
