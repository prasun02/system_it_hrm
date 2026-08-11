"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { CompanySettings } from "@/lib/company-settings";

type NavItem = { label: string; href: string; symbol: string; badge?: string };

const navigation: Array<{ label: string; items: NavItem[] }> = [
  { label: "Workspace", items: [
    { label: "Dashboard", href: "/", symbol: "⌂" },
    { label: "Employees", href: "/employees", symbol: "◎" },
    { label: "Branches", href: "/modules/branches", symbol: "◇" },
    { label: "Departments", href: "/departments", symbol: "▪" },
  ] },
  { label: "Workforce", items: [
    { label: "Attendance", href: "/attendance", symbol: "◷", badge: "Live" },
    { label: "Leave", href: "/modules/leave", symbol: "◇" },
    { label: "Shifts & roster", href: "/modules/shifts-roster", symbol: "↻" },
    { label: "Payroll", href: "/modules/payroll", symbol: "৳" },
    { label: "Overtime", href: "/modules/overtime", symbol: "◴" },
    { label: "Performance", href: "/modules/performance", symbol: "△" },
    { label: "Training", href: "/modules/training", symbol: "▤" },
  ] },
  { label: "Operations", items: [
    { label: "Recruitment", href: "/modules/recruitment", symbol: "+" },
    { label: "Assets", href: "/modules/assets", symbol: "□" },
    { label: "Loans", href: "/modules/loans", symbol: "◫" },
    { label: "Expenses", href: "/modules/expenses", symbol: "৳" },
    { label: "HR requests", href: "/modules/hr-requests", symbol: "≡" },
    { label: "Reports", href: "/modules/reports", symbol: "▥" },
    { label: "Approvals", href: "/modules/approvals", symbol: "✓", badge: "12" },
  ] },
  { label: "Control", items: [
    { label: "Audit logs", href: "/audit-logs", symbol: "≋" },
    { label: "User management", href: "/modules/user-management", symbol: "◎" },
    { label: "System settings", href: "/settings", symbol: "⚙" },
    { label: "Demo control", href: "/demo-control", symbol: "▶", badge: "Admin" },
  ] },
];

export function AppShell({ children, company }: { children: React.ReactNode; company: CompanySettings }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (pathname === "/login") return <>{children}</>;

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark">SI</span><div><strong>{company.appName}</strong><span>{company.companyName}</span></div><button className="mobile-close" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}>×</button></div>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {navigation.map((group) => <div className="nav-group" key={group.label}><p>{group.label}</p>{group.items.filter((item) => company.demoMode || item.href !== "/demo-control").map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return <Link className={`nav-item ${active ? "nav-item-active" : ""}`} href={item.href} key={item.label} onClick={() => setMenuOpen(false)}><span className="nav-symbol">{item.symbol}</span><span>{item.label}</span>{item.badge && <small>{item.badge}</small>}</Link>;
        })}</div>)}
      </nav>
      <div className="sidebar-footer"><div className="storage-meter"><div><span>Demo readiness</span><strong>96%</strong></div><div className="storage-track"><span /></div><p>100 synthetic employee profiles ready</p></div></div>
    </aside>
    {menuOpen && <button className="sidebar-overlay" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <div className="app-main">
      <header className="topbar">
        <button className="icon-button mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}>☰</button>
        <div className="global-search"><span aria-hidden="true">⌕</span><input aria-label="Search employees, documents and requests" placeholder="Search employees, documents, requests..." /><kbd>Ctrl K</kbd></div>
        <div className="topbar-actions">
          <button className="branch-switcher" type="button"><span className="branch-indicator" />Dhaka Head Office<span aria-hidden="true">⌄</span></button>
          <button className="icon-button notification-button" type="button" aria-label="Notifications">◇<span>5</span></button>
          <div className="profile-menu-wrap">
            <button className="profile-button" type="button" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)}><span className="avatar avatar-top">{company.demoMode ? "B" : "A"}</span><span className="profile-copy"><strong>{company.demoMode ? "Bandhan" : "Administrator"}</strong><small>{company.demoMode ? "System Administrator" : "Account required"}</small></span><span aria-hidden="true">⌄</span></button>
            {profileOpen && <div className="profile-dropdown"><p>{company.demoMode ? "Demo administrator" : "Production mode"}</p><strong>{company.demoMode ? "bandhan@systemit.demo" : "Configure authenticated user"}</strong>{company.demoMode && <span className="profile-status">● Active · SYSTEM_ADMIN</span>}<Link href="/settings" onClick={() => setProfileOpen(false)}>Account settings</Link>{company.demoMode && <Link href="/api/demo-logout">End demo session</Link>}</div>}
          </div>
        </div>
      </header>
      <div className="content-area">{company.demoMode && <div className="demo-environment-bar"><strong>DEMO ENVIRONMENT</strong><span>System IT simulation data · No physical attendance hardware connected</span></div>}{children}</div>
    </div>
  </div>;
}
