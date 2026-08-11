# System IT HRM

System IT HRM is a secure, responsive demonstration of multi-branch human resources and central biometric attendance management for 100 synthetic employees. It includes organization setup, employee records, ten departments, twenty-plus designations, five branches, attendance devices and raw events, leave, overtime, payroll previews, assets, requests, approvals, reporting, audit history, and Bandhan’s protected Demo Control Center.

## Demo identity

- Company: System IT
- Application: System IT HRM
- Administrator: Bandhan
- Role: System Administrator (`SYSTEM_ADMIN`)
- Demo email: `bandhan@systemit.demo`
- Country/currency/timezone: Bangladesh / BDT / Asia/Dhaka

No production password, real biometric template, government identifier, bank account, passport, private phone number, or physical-device claim is stored in the repository.

## Technology

- Next.js App Router, TypeScript, React and Cloudflare-compatible Vinext
- Supabase PostgreSQL, Auth, private Storage and Row Level Security
- Provider-independent biometric attendance integration contracts
- Reproducible migrations and synthetic demo seed data

## Quick start

1. Install Node.js 22.13 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and provide your own environment values.
4. Apply `supabase/migrations` in filename order.
5. Run `supabase/seed.sql` only for an approved demo environment.
6. Run `npm run dev`.
7. Open `/login` and enter the demo as Bandhan.

The UI can preview synthetic data without Supabase. Persistent login, writes and audit storage require a configured Supabase project. See [DEPLOYMENT-README.md](DEPLOYMENT-README.md) for the complete setup and production-conversion checklist.

## Safety boundary

`DEMO_MODE=true` enables the simulator and synthetic devices. Set `DEMO_MODE=false` before production conversion. Production attendance terminals must connect through a trusted backend integration service over VPN/private connectivity; the browser must never connect directly to devices.
