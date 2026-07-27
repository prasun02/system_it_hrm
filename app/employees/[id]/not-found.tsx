import Link from "next/link";

export default function EmployeeNotFound() {
  return (
    <main className="page centered-state">
      <span className="centered-symbol">◎</span>
      <h1>Employee not found</h1>
      <p>This record may have been archived or you may not have permission to view it.</p>
      <Link className="button button-primary" href="/employees">Return to directory</Link>
    </main>
  );
}
