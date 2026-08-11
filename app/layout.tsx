import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { headers } from "next/headers";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

function safeOrigin(host: string | null, protocol: string | null) {
  const fallback = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!host || !/^[a-z0-9.-]+(?::\d+)?$/i.test(host)) return fallback;
  return `${protocol === "http" ? "http" : "https"}://${host}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto");
  const origin = safeOrigin(host, protocol);
  const description =
    "A secure, role-aware human resource management workspace for a 100-person organization.";

  return {
    title: {
      default: "PeopleAxis HRM",
      template: "%s · PeopleAxis HRM",
    },
    description,
    metadataBase: new URL(origin),
    openGraph: {
      title: "PeopleAxis HRM",
      description,
      type: "website",
      images: [
        {
          url: new URL("/og-attendance.png", origin).toString(),
          width: 1664,
          height: 960,
          alt: "PeopleAxis HRM central attendance command center",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "PeopleAxis HRM",
      description,
      images: [new URL("/og-attendance.png", origin).toString()],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
