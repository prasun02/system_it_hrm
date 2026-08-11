"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavItem = {
  label: string;
  href?: string;
  symbol: string;
  badge?: string;
};

const navigation: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", href: "/", symbol: "⌂" },
      { label: "Employees", href: "/employees", symbol: "◎" },
      { label: "Departments", href: "/departments", symbol: "▦" },
    ],
  },
  {
    label: "Workforce",
    items: [
      { label: "Attendance", href: "/attendance", symbol: "◷", badge: "Live" },
      { label: "Leave", symbol: "◇" },
      { label: "Shifts & roster", symbol: "↻" },
      { label: "Payroll", symbol: "৳", badge: "Phase 3" },
      { label: "Performance", symbol: "△" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Recruitment", symbol: "＋" },
      { label: "Assets", symbol: "□" },
      { label: "Reports", symbol: "▥" },
      { label: "Approvals", symbol: "✓", badge: "12" },
    ],
  },
  {
    label: "Control",
    items: [
      { label: "Audit logs", href: "/audit-logs", symbol: "≋" },
      { label: "Settings", href: "/settings", symbol: "⚙" },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">P</span>
          <div>
            <strong>PeopleAxis</strong>
            <span>Human resources</span>
          </div>
          <button
            className="mobile-close"
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : Boolean(item.href && pathname.startsWith(item.href));

                if (!item.href) {
                  return (
                    <span className="nav-item nav-item-disabled" key={item.label}>
                      <span className="nav-symbol">{item.symbol}</span>
                      <span>{item.label}</span>
                      {item.badge && <small>{item.badge}</small>}
                    </span>
                  );
                }

                return (
                  <Link
                    className={`nav-item ${active ? "nav-item-active" : ""}`}
                    href={item.href}
                    key={item.label}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="nav-symbol">{item.symbol}</span>
                    <span>{item.label}</span>
                    {item.badge && <small>{item.badge}</small>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="storage-meter">
            <div><span>Employee profiles</span><strong>94%</strong></div>
            <div className="storage-track"><span /></div>
            <p>6 profiles need information</p>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            type="button"
            aria-label="Open navigation"
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
          <div className="global-search">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search employees, documents and requests"
              placeholder="Search employees, documents, requests..."
            />
            <kbd>Ctrl K</kbd>
          </div>
          <div className="topbar-actions">
            <button className="branch-switcher" type="button">
              <span className="branch-indicator" />
              Dhaka HQ
              <span aria-hidden="true">⌄</span>
            </button>
            <button className="icon-button notification-button" type="button" aria-label="Notifications">
              ♢
              <span>5</span>
            </button>
            <div className="profile-menu-wrap">
              <button
                className="profile-button"
                type="button"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((value) => !value)}
              >
                <span className="avatar avatar-top">AK</span>
                <span className="profile-copy">
                  <strong>Ayesha Khan</strong>
                  <small>Super Admin</small>
                </span>
                <span aria-hidden="true">⌄</span>
              </button>
              {profileOpen && (
                <div className="profile-dropdown">
                  <p>Signed in as</p>
                  <strong>admin@peopleaxis.demo</strong>
                  <Link href="/settings" onClick={() => setProfileOpen(false)}>
                    Account settings
                  </Link>
                  <button type="button">Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content-area">{children}</div>
      </div>
    </div>
  );
}
