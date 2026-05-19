# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OSMS is a multi-tenant B2B SaaS platform for optical retail businesses. Stores subscribe and operate in isolated data environments. Key domains: patient/prescription management, POS ordering with barcode scanning, frame/lens inventory, and financial analytics.

## Tech Stack

- **Framework:** Next.js 16 (App Router) — **WARNING:** This version has breaking changes from earlier releases. Read `node_modules/next/dist/docs/` before writing any code.
- **Language:** TypeScript (strict, no `any`)
- **Styling:** Tailwind CSS v4, Shadcn UI (Radix Primitives) — *not yet installed*
- **Database & Auth:** Supabase (PostgreSQL + Row-Level Security) — *not yet installed*
- **State Management:** Zustand — *not yet installed*
- **React Compiler:** Enabled (`reactCompiler: true` in `next.config.ts`) — do not manually add `useMemo`/`useCallback` where the compiler handles it

## Commands

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # ESLint (core-web-vitals + TypeScript rules)
```

Tests (`npm run test`) and formatting (`npm run format`) are not yet configured.

## Architecture

### Route Groups

```text
src/app/
├── (auth)/          # Signup, login, password reset — public routes
├── (dashboard)/     # Auth-gated application shell
│   ├── tenant/      # Store workspace: POS, eye records, inventory, orders
│   └── superadmin/  # SaaS platform admin panel
├── api/             # API route handlers
└── page.tsx         # SaaS marketing/landing page
```

### Feature Modules

Business logic lives in `src/features/` rather than in route files:

| Module | Responsibility |
| --- | --- |
| `patients/` | Profiles, historical timelines, omni-search |
| `prescriptions/` | Eye records (OD/OS: SPH, CYL, Axis, ADD, PD) |
| `inventory/` | Frame/lens stock, SKU engine, barcode scanner listener |
| `orders/` | Estimate creation, kanban delivery queue (pending → ready → delivered) |
| `billing/` | Stripe subscriptions, ledger, analytics |

Shared UI primitives go in `src/components/ui/`, shared form elements in `src/components/forms/`, third-party configs in `src/lib/`, global types in `src/types/`.

### Multi-Tenant Security (CRITICAL)

Every store-data table must have:

1. RLS enabled: `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`
2. A `tenant_id UUID REFERENCES tenants(id)` column
3. A tenant isolation policy:

   ```sql
   CREATE POLICY tenant_isolation_policy ON <table>
     FOR ALL
     USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
   ```

Never run queries client-side without Supabase's RLS-aware auth policies. Server-side queries must resolve `tenant_id` from the authenticated session.

### Key Database Tables

`tenants` → `subscriptions` (Stripe billing state per tenant)  
`tenants` → `profiles` (users; roles: `superadmin`, `store_admin`, `staff`)  
`tenants` → `patients` (unique per `tenant_id + phone`)  
`patients` → `eye_records` (OD/OS clinical fields + PD)  
`patients` → `orders` (linked to `eye_record_id`; computed `balance_due = total_amount - advance_paid`)  
`orders` → `order_items` → `inventory` (SKU/barcode engine; auto-generated barcodes for thermal printers)

### Component Pattern

Use React Server Components by default. Add `"use client"` only for interactive state, hooks, or browser APIs (e.g., the USB/Bluetooth barcode scanner listener).

## Git Workflow

Commit messages in imperative mood with conventional prefix: `feat:`, `fix:`, `chore:`, etc.  
Run `npm run lint` and `npm run build` before deployment checks.
