"use client";

export function PrintDocumentButton() {
  return <button className="button button-primary document-print-button" type="button" onClick={() => window.print()}>Print / Save PDF</button>;
}
