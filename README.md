# Par4Good — Golf Charity Subscription Platform

> Golf that gives back. Track scores, win monthly prizes, support charities.

Built for the **Digital Heroes Full-Stack Trainee Selection** assignment.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS + custom design tokens |
| Database | Supabase (PostgreSQL + RLS) |
| Auth | Supabase Auth (JWT) |
| Payments | Stripe (subscriptions + webhooks) |
| Deployment | Vercel |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Homepage (hero, how it works, prizes, charities, pricing)
│   ├── login/                # Login page
│   ├── signup/               # 3-step signup (account → plan → charity)
│   ├── charities/            # Public charity directory
│   ├── dashboard/            # User dashboard
│   │   ├── page.tsx          # Overview (stats, scores, charity, draws)
│   │   ├── scores/           # Score entry & management (rolling 5-score)
│   │   ├── charity/          # Charity selection & contribution %
│   │   ├── draws/            # Draw history & match results
│   │   └── winnings/         # Prize tracking & proof upload
│   ├── admin/                # Admin panel
│   │   ├── page.tsx          # Admin overview
│   │   ├── users/            # User management
│   │   ├── draws/            # Draw engine (configure, simulate, publish)
│   │   ├── charities/        # Charity CRUD
│   │   ├── winners/          # Winner verification & payouts
│   │   └── reports/          # Analytics & reports
│   └── api/
│       ├── scores/           # Score CRUD API
│       ├── draws/            # Draws API
│       ├── winners/          # Winners API
│       └── stripe/
│           ├── checkout/     # Create Stripe checkout session
│           └── webhook/      # Handle Stripe lifecycle events
├── components/
│   ├── ui/                   # Button, Card, Badge, Input, StatCard
│   ├── layout/               # Navbar, Footer
│   ├── dashboard/            # DashboardSidebar
│   └── admin/                # AdminSidebar, WinnerActions
├── lib/
│   ├── supabase/             # Browser + server clients
│   ├── stripe/               # Stripe client + plan config
│   ├── draw/                 # Draw engine (random + algorithmic)
│   └── utils.ts              # cn, formatPence, formatDate, getInitials
├── types/index.ts            # All TypeScript types + constants
└── middleware.ts             # Auth protection for /dashboard and /admin
supabase/
└── schema.sql                # Full DB schema — run in Supabase SQL Editor
```

---

## Setup Guide

### 1. Supabase

1. Go to [supabase.com](https://supabase.com) → New Project
2. Go to **SQL Editor** → paste the entire contents of `supabase/schema.sql` → Run
3. Go to **Project Settings → API** → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
4. Go to **Storage** → Create bucket named `winner-proofs` (set to public)

### 2. Stripe

1. Go to [stripe.com](https://stripe.com) → Create account
2. Go to **Developers → API Keys** → copy:
   - Publishable key → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Secret key → `STRIPE_SECRET_KEY`
3. Go to **Products** → Create two products:
   - **Par4Good Monthly** — £19.99/month recurring → copy Price ID → `STRIPE_MONTHLY_PRICE_ID`
   - **Par4Good Yearly** — £199.99/year recurring → copy Price ID → `STRIPE_YEARLY_PRICE_ID`
4. Go to **Developers → Webhooks** → Add endpoint:
   - URL: `https://your-vercel-url.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy signing secret → `STRIPE_WEBHOOK_SECRET`

### 3. Environment Variables

Copy `.env.local` and fill in all values from steps above.

### 4. Create Admin User

After deploying and signing up, run this in Supabase SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
```

### 5. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (use a NEW Vercel account as per requirements)
vercel --prod
```

Add all environment variables in Vercel dashboard → Settings → Environment Variables.

---

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## Key Features Implemented

### Score System
- Rolling 5-score limit enforced at DB level via PostgreSQL trigger
- Scores range 1–45 (Stableford format)
- Reverse chronological display
- Full CRUD with inline edit

### Draw Engine (`src/lib/draw/engine.ts`)
- **Random mode**: 5 unique numbers from 1–45
- **Algorithmic mode**: weighted by score frequency across all users
- Prize pool auto-calculation (40% jackpot / 35% match4 / 25% match3)
- Jackpot rollover if no 5-match winner
- Equal prize split among multiple winners in same tier

### Subscription System
- Monthly (£19.99) and Yearly (£199.99) plans
- Stripe Checkout + webhook lifecycle handling
- Real-time status validation via middleware

### Charity System
- Minimum 10% contribution, user-adjustable up to 50%
- Full charity directory with search + category filter
- Featured charity spotlight on homepage

### Winner Verification
- Proof upload to Supabase Storage
- Admin approve/reject workflow
- Payment status tracking (pending → paid)

### Security
- Row Level Security on all tables
- JWT auth via Supabase
- Admin role check in middleware
- Service role key only used server-side

---

## Test Credentials

After running the schema and creating accounts:

| Role | Email | Password |
|------|-------|----------|
| User | user@par4good.com | password123 |
| Admin | admin@par4good.com | admin123 |

> Create these via the signup page, then set admin role via SQL.
