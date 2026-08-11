import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { headers } from "next/headers";
import { AppShell } from "@/components/app-shell";
import { getCompanySettings } from "@/lib/company-settings";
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
  const company = await getCompanySettings();
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto");
  const origin = safeOrigin(host, protocol);
  const description = `A secure, multi-branch human resource and biometric attendance demonstration for ${company.companyName}.`;

  return {
    title: {
      default: company.appName,
      template: `%s · ${company.appName}`,
    },
    description,
    metadataBase: new URL(origin),
    openGraph: {
      title: company.appName,
      description,
      type: "website",
      images: [
        {
          url: new URL("/og.png", origin).toString(),
          width: 1664,
          height: 960,
          alt: `${company.appName} management and attendance command center`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: company.appName,
      description,
      images: [new URL("/og.png", origin).toString()],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const company = await getCompanySettings();
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        <AppShell company={company}>
          {company.demoMode ? children : <main className="page production-mode-notice"><p className="page-eyebrow">System IT HRM</p><h1>Production data connection required</h1><p>Demo records, simulator actions, demo credentials and simulated devices are disabled because DEMO_MODE=false. Configure Supabase authentication and production data services before enabling operational access.</p></main>}
        </AppShell>
      </body>
    </html>
  );
}
