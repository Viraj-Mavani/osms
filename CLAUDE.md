# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OSMS is a multi-tenant B2B SaaS platform for optical retail businesses. Stores subscribe and operate in isolated data environments. Key domains: patient/prescription management, POS ordering with barcode scanning, frame/lens inventory, and financial analytics.

## Tech Stack

- **Framework:** Next.js 16 (App Router) — **WARNING:** This version has breaking changes from earlier releases (middleware → `proxy.ts`, etc.). Read `node_modules/next/dist/docs/` before writing any code.
- **Language:** TypeScript (strict, no `any`)
- **Styling:** Tailwind CSS v4 + Shadcn UI (Radix Primitives)
- **Database & Auth:** Supabase (PostgreSQL + Row-Level Security) via `@supabase/ssr`
- **State Management:** Zustand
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

## Design System & UI

All components must follow this design system. Do not deviate from these tokens. The full implementation lives in `src/app/globals.css`.

### Color Palette (oklch)

| Token (CSS var) | Value | Role |
| --- | --- | --- |
| `--background` | `oklch(0.975 0.008 240)` | Page background — cool off-white |
| `--card` | `oklch(1 0 0)` | Card surfaces — pure white |
| `--primary` | `oklch(0.38 0.14 220)` | Deep optical blue — CTA, active states |
| `--primary-foreground` | `oklch(0.985 0 0)` | Text on primary |
| `--muted` | `oklch(0.94 0.006 230)` | Subtle backgrounds |
| `--muted-foreground` | `oklch(0.52 0.01 230)` | Secondary text |
| `--accent` | `oklch(0.93 0.015 220)` | Soft primary tint — hover states |
| `--border` | `oklch(0.9 0.008 240)` | Hairline borders |
| `--ring` | `oklch(0.38 0.14 220)` | Focus rings — matches primary |

### Glassmorphism

Two reusable utility classes defined in `globals.css`:

| Class | Use |
| --- | --- |
| `.glass` | Elevated panels, feature cards, modals — `bg-white/65 backdrop-blur-md border-white/45` |
| `.glass-subtle` | Dropdowns, overlays — `bg-white/45 backdrop-blur-sm border-white/30` |

Never hardcode `backdrop-filter` inline — always use `.glass` or `.glass-subtle`.

### Microanimations

- **All interactive elements** (`button`, `input`, `a`, `[role="button"]`, `[role="tab"]`, `[role="option"]`) get `transition: all 300ms ease-out` via the global base layer — do not repeat it on individual components.
- **Hoverable cards:** Add `.card-lift` class for a 2px vertical lift + shadow increase on hover.
- **Button press:** Active state `scale(0.97)` is applied globally — do not add `active:scale-*` manually.
- For any additional animations, prefer Tailwind's `transition-*` utilities over inline styles.

### Component Rules

- Page background: always `bg-background` (never `bg-white` or custom colors for the page shell)
- Cards: use Shadcn `<Card>` or `className="bg-card rounded-xl border border-border shadow-sm"`
- Glassmorphic surfaces: use `.glass` class — these sit *above* cards in visual hierarchy
- Primary buttons: Shadcn `<Button>` default variant (uses `--primary` automatically)
- Inputs: Shadcn `<Input>` — gets transition from base layer automatically

## Git Workflow

Commit messages in imperative mood with conventional prefix: `feat:`, `fix:`, `chore:`, etc.  
Run `npm run lint` and `npm run build` before deployment checks.
