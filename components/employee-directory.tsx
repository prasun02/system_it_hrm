"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, ProgressBar } from "@/components/ui";
import { employees } from "@/lib/demo-data";

const PAGE_SIZE = 10;

function badgeTone(status: string) {
  if (status === "Active") return "success" as const;
  if (status === "Probation" || status === "On leave") return "warning" as const;
  return "neutral" as const;
}

export function EmployeeDirectory() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return employees.filter((employee) => {
      const queryMatch =
        !term ||
        employee.name.toLowerCase().includes(term) ||
        employee.id.toLowerCase().includes(term) ||
        employee.email.toLowerCase().includes(term) ||
        employee.designation.toLowerCase().includes(term);
      const departmentMatch =
        department === "All departments" || employee.department === department;
      const statusMatch = status === "All statuses" || employee.status === status;
      return queryMatch && departmentMatch && statusMatch;
    });
  }, [department, query, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setPage(1);
  }

  function exportCsv() {
    const header = [
      "Employee ID",
      "Name",
      "Work Email",
      "Department",
      "Designation",
      "Branch",
      "Employment Type",
      "Status",
    ];
    const rows = filtered.map((employee) => [
      employee.id,
      employee.name,
      employee.email,
      employee.department,
      employee.designation,
      employee.branch,
      employee.type,
      employee.status,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "peopleaxis-employee-directory.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel directory-panel">
      <div className="directory-toolbar">
        <div className="table-search">
          <span aria-hidden="true">⌕</span>
          <input
            aria-label="Search employee directory"
            placeholder="Search by name, ID, email or role"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetPage();
            }}
          />
        </div>
        <select
          aria-label="Filter by department"
          value={department}
          onChange={(event) => {
            setDepartment(event.target.value);
            resetPage();
          }}
        >
          <option>All departments</option>
          <option>Operations</option>
          <option>Sales &amp; Marketing</option>
          <option>Technical Support</option>
          <option>Accounts &amp; Finance</option>
          <option>Human Resources</option>
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            resetPage();
          }}
        >
          <option>All statuses</option>
          <option>Active</option>
          <option>Probation</option>
          <option>On leave</option>
          <option>Resigned</option>
        </select>
        <button className="button button-secondary" type="button" onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Employment</th>
              <th>Department</th>
              <th>Branch</th>
              <th>Profile</th>
              <th>Status</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((employee) => (
              <tr key={employee.id}>
                <td>
                  <div className="employee-cell">
                    <span className="avatar">{employee.initials}</span>
                    <div>
                      <Link href={`/employees/${employee.id}`}>{employee.name}</Link>
                      <span>{employee.id} · {employee.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <strong className="table-primary">{employee.designation}</strong>
                  <span className="table-secondary">{employee.type}</span>
                </td>
                <td>{employee.department}</td>
                <td>{employee.branch}</td>
                <td>
                  <div className="profile-progress">
                    <ProgressBar
                      value={employee.profileCompletion}
                      tone={employee.profileCompletion < 90 ? "warning" : "success"}
                    />
                    <span>{employee.profileCompletion}%</span>
                  </div>
                </td>
                <td>
                  <Badge tone={badgeTone(employee.status)}>{employee.status}</Badge>
                </td>
                <td>
                  <Link
                    className="row-action"
                    href={`/employees/${employee.id}`}
                    aria-label={`View ${employee.name}`}
                  >
                    →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 && (
        <div className="empty-state">
          <span aria-hidden="true">⌕</span>
          <h3>No employees found</h3>
          <p>Try changing the search term or clearing a filter.</p>
        </div>
      )}

      <footer className="table-footer">
        <span>
          Showing {visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
          {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} employees
        </span>
        <div className="pagination">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            ← Previous
          </button>
          <span>{currentPage} / {pageCount}</span>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
          >
            Next →
          </button>
        </div>
      </footer>
    </section>
  );
}
