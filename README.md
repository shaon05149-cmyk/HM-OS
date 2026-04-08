# HM-OS — Healthy Mushroom Operating System
### Partnership Accounting & Business Management Platform

A production-grade, double-entry accounting system built for **AgriFarm Partnership** — a mushroom farming operation. Built with Next.js 14, PostgreSQL, Prisma, and Tailwind CSS. Installable as a PWA.

---

## Quick Start (5 minutes)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally (or a hosted connection string)

### 1. Clone and install
```bash
git clone <your-repo>
cd hm-os
npm install
```

### 2. Configure environment
```bash
cp env.example .env
# Edit .env — set DATABASE_URL to your PostgreSQL connection string
```

**Minimum required in `.env`:**
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hm_os?schema=public"
```

### 3. Set up the database
```bash
npm run db:generate   # Generate Prisma client
npm run db:migrate    # Apply schema (creates all tables)
npm run db:seed       # Seed 35-account Chart of Accounts + 10 sample entries
```

### 4. Run
```bash
npm run dev
```

Open **http://localhost:3000** — redirects automatically to `/dashboard`.

---

## Complete File Map

```
hm-os/
│
├── app/
│   ├── layout.tsx                          Root layout (PWA meta, dark-mode script)
│   ├── globals.css                         Design tokens, CSS variables, print styles
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx                      Sidebar + header + mobile nav + Sonner toasts
│   │   ├── dashboard/page.tsx              Executive dashboard (KPIs, charts, aging)
│   │   ├── accounts/page.tsx               Chart of Accounts (CRUD, type groups)
│   │   ├── journal/page.tsx                Journal Entry form + General Ledger table
│   │   ├── journal/[id]/invoice/           Standalone invoice page + print portal
│   │   ├── ledger/page.tsx                 General Ledger (per-account running balance)
│   │   ├── trial-balance/page.tsx          Trial Balance (D=C verification)
│   │   ├── profit-loss/page.tsx            P&L Statement (Revenue → Net Income)
│   │   ├── balance-sheet/page.tsx          Balance Sheet (Assets = L + E)
│   │   ├── partners/page.tsx               Partner Equity (capital, drawings, allocation)
│   │   ├── receivables/page.tsx            AR Aging schedule (5 buckets)
│   │   ├── payables/page.tsx               AP Aging schedule (5 buckets)
│   │   └── inventory/page.tsx              Inventory valuation + movement drill-down
│   │
│   └── api/
│       ├── accounts/route.ts               GET list, POST create
│       ├── accounts/[id]/route.ts          GET single, PATCH deactivate
│       ├── accounts/[id]/ledger/route.ts   Running balance ledger
│       ├── journal-entries/route.ts        GET paginated list, POST create
│       ├── journal-entries/[id]/post/      PATCH: draft → posted (immutable)
│       ├── journal-entries/[id]/reverse/   POST: creates reversing entry
│       ├── dashboard/route.ts              GET dashboard KPIs
│       ├── receivables/route.ts            GET AR aging
│       ├── receivables/export/pdf/         GET printable HTML
│       ├── payables/route.ts               GET AP aging
│       ├── payables/export/pdf/            GET printable HTML
│       ├── inventory/route.ts              GET inventory balances
│       ├── inventory/[id]/movements/       GET per-account movement ledger
│       ├── reports/trial-balance/route.ts  GET trial balance report
│       ├── reports/profit-loss/route.ts    GET P&L report
│       ├── reports/balance-sheet/route.ts  GET balance sheet
│       ├── reports/partner-equity/route.ts GET partner equity statement
│       └── reports/[report]/export/        GET CSV or PDF for any report
│
├── components/
│   ├── ui/
│   │   ├── Button.tsx      Double-click protected button (onClickAsync)
│   │   ├── Modal.tsx       Confirmation modal + ReversalModal
│   │   └── Skeleton.tsx    Shimmer loaders matching exact layouts
│   ├── invoice/
│   │   └── PrintInvoice.tsx  A4 two-up invoice (Customer + Office copy)
│   └── reports/
│       └── shared.tsx      Legacy shared report components (PeriodPicker, etc.)
│
├── lib/
│   ├── prisma.ts           Prisma singleton (hot-reload safe)
│   ├── utils.ts            cn(), formatCurrency(), formatDate()
│   └── accounting/
│       ├── core.ts         Double-entry validation, normal balance rules, reversals
│       ├── reports.ts      Trial balance, P&L, balance sheet, partner equity generators
│       ├── dashboard.ts    KPI engine (cash, AR, AP, net income, inventory)
│       ├── operations.ts   AR/AP aging schedules, inventory movements
│       ├── invoice.ts      JournalEntry → InvoiceData transformer
│       └── pdf-export.ts   HTML-based print renderer (trial balance, P&L, AR/AP)
│
├── prisma/
│   ├── schema.prisma       Full relational schema (6 models)
│   └── seed.ts             35-account CoA + 10 realistic journal entries
│
├── public/
│   ├── manifest.json       PWA web app manifest
│   ├── browserconfig.xml   Windows tile config
│   └── icons/README.md     Icon generation instructions
│
├── next.config.js          Next.js + next-pwa configuration
├── tailwind.config.ts      Design tokens, tabular-nums plugin, animations
├── tsconfig.json           TypeScript config with @/ path alias
├── postcss.config.js       Tailwind + Autoprefixer
├── .eslintrc.json          ESLint (next/core-web-vitals)
├── .gitignore              Node, Next.js, Prisma, env files
└── env.example             All environment variables documented
```

---

## Core Accounting Rules

### 1. Double-Entry Strictness
Every transaction is a journal entry. Debits must equal credits **exactly**. The API rejects any unbalanced entry at the validation layer (`lib/accounting/core.ts`) before it reaches the database.

### 2. Immutability
Once a journal entry is **Posted**, it cannot be edited or deleted. Corrections require a **Reversing Entry** — a new entry with swapped debits/credits. The original is marked `REVERSED`.

```
DRAFT → (post) → POSTED → (reverse) → REVERSED
                    ↓
              Creates new POSTED reversal entry
```

### 3. Derived Reporting
**No stored totals anywhere.** Every figure — cash balance, net income, receivables, inventory value — is calculated on-the-fly from raw `journal_lines` using `GROUP BY` aggregation. This guarantees mathematical integrity and eliminates sync bugs.

### 4. Normal Balance Rules
```
ASSET    + EXPENSE  → increased by DEBIT   (DR+, CR-)
LIABILITY + EQUITY + REVENUE → increased by CREDIT  (DR-, CR+)
```

### 5. Partnership Equity Structure
```
3001  Rahman — Capital    (60% profit share)
3002  Karim  — Capital    (40% profit share)
3011  Rahman — Drawings
3012  Karim  — Drawings
3900  Retained Earnings
```
Partner equity accounts are linked to `Partner` records. Net income is allocated by `profitShare` ratio on the Partner Equity report.

---

## Chart of Accounts Structure

| Range | Type | Examples |
|-------|------|---------|
| 1xxx  | Assets | Cash, Bank, AR, Inventory, Equipment |
| 2xxx  | Liabilities | AP, Loans, Tax Payable |
| 3xxx  | Equity | Partner Capital, Drawings, Retained Earnings |
| 4xxx  | Revenue | Fresh Produce Sales, Spawn Sales |
| 5xxx  | COGS | Direct materials, Direct labour |
| 6xxx  | Expenses | Salaries, Utilities, Fuel, Fertiliser |

---

## Design System

### Typography
All financial values use **IBM Plex Mono** with `font-variant-numeric: tabular-nums` via the `.financial` CSS class and `tabular` Tailwind utility. This ensures decimal points align vertically in every table.

### Alignment Rule (strict)
- Text → left-aligned
- Numbers/currency → right-aligned (`.financial` class)

### Color Tokens (CSS variables)
```css
--brand:            #059669  /* Emerald-600  — accent, buttons    */
--positive:         #10B981  /* Emerald-500  — profit, inflows    */
--negative:         #E11D48  /* Rose-600     — loss, outflows     */
--warning:          #D97706  /* Amber-600    — aging, overdue     */
--surface-page:     #F8F7F4  /* Warm off-white background        */
--text-primary:     #0F172A  /* Slate-900                        */
```
Full light + dark mode support via CSS custom properties. Dark mode toggled by `.dark` class on `<html>`.

### Defensive UX
- **Double-click protection**: All submit/post buttons use `onClickAsync` — disabled instantly on first click, spinner shown until the promise resolves.
- **Confirmation modals**: Every destructive action (deactivate account, reverse entry) requires a `ConfirmModal`.
- **Toast notifications**: Sonner toasts for all success/error states (bottom-right, 4 second duration).
- **Skeleton loaders**: All data-fetching states show shimmer skeletons that match the exact final layout — zero content shift on load.

---

## Invoice Printing

The `PrintInvoice` component renders an **A4 landscape two-up layout**: Customer Copy on the left, Office Copy on the right, with a dashed divider between them. It fits on a single printed page.

**Access:**
1. In the Journal Entries ledger, expand any **SALE** entry → click **Print Invoice**
2. Or navigate directly: `/journal/[entryId]/invoice`

**Print:** Click "Print / PDF" in the preview overlay → browser print dialog → "Save as PDF".

The `journalEntryToInvoice()` transformer in `lib/accounting/invoice.ts` converts a journal entry into invoice data automatically, including party name extraction from the description field.

---

## PWA Installation

The app is installable on desktop and mobile:

1. Open in Chrome/Edge → address bar shows an install icon
2. On iOS Safari: Share → "Add to Home Screen"
3. On Android Chrome: Menu → "Add to Home Screen"

**Before deploying**, generate PWA icons:
```bash
npx pwa-asset-generator logo.png public/icons \
  --background "#059669" \
  --manifest public/manifest.json
```

---

## Database Commands

```bash
npm run db:generate   # Regenerate Prisma client after schema changes
npm run db:migrate    # Apply migrations (creates tables)
npm run db:seed       # Seed Chart of Accounts + sample journal entries
npm run db:studio     # Open Prisma Studio (visual DB browser at :5555)
npm run db:reset      # ⚠ Drop + recreate + re-seed (destructive)
npm run db:push       # Push schema without migration (prototype only)
```

---

## Production Deployment

### Environment variables required
```bash
DATABASE_URL="postgresql://..."    # PostgreSQL with SSL
NEXTAUTH_SECRET="<32-char random>" # openssl rand -base64 32
NODE_ENV="production"
```

### Build
```bash
npm run db:generate
npm run db:migrate
npm run build
npm run start
```

### Recommended platforms
- **Database**: Neon, Supabase, Railway, or Render (all support PostgreSQL)
- **App**: Vercel (zero-config Next.js), Railway, or Render
- **Docker**: `Dockerfile` can be added — standard Node 18 Alpine image

---

## Architecture Notes

### No stored aggregates
The `getAccountTotals()` function in `lib/accounting/reports.ts` runs a single `prisma.journalLine.groupBy()` aggregation query. Every report — trial balance, P&L, balance sheet, partner equity, dashboard KPIs — calls this function. There are no denormalized totals anywhere in the schema.

### Decimal precision
All monetary calculations use `decimal.js` configured to 20 significant figures with `ROUND_HALF_UP`. This avoids IEEE 754 floating-point errors that are unacceptable in financial software.

### Prisma singleton
`lib/prisma.ts` uses the `globalThis` pattern to prevent multiple `PrismaClient` instances during Next.js hot-reload in development. In production, a single instance is created and reused.

---

*HM-OS v1.0.0 — AgriFarm Partnership · Built with Next.js 14, Prisma, PostgreSQL, Tailwind CSS*

