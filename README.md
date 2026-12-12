# Core Finance

Core Finance is a full-stack personal finance web app. Users link their bank accounts through Plaid, and the app syncs transactions and balances, tracks budgets by category and month, and summarizes spending, income, and net flow on a dashboard. Optional AI endpoints provide financial insights.

> This repository is a sanitized class version prepared for non-proprietary sharing. Secrets and proprietary keys are not included.

## Features

- **Bank connections:** link accounts with Plaid and import accounts, balances, and transactions
- **Dashboard and analytics:** spending, income, net flow, and category breakdowns, with charts built on Recharts
- **Budgets:** create budgets by category and month, with rollover, alerts, auto-budget suggestions, and location-aware budgeting
- **Bills:** track bills and upcoming payments
- **AI insights (optional):** OpenAI-powered endpoints for transaction categorization, budget generation and analysis, and a financial chat assistant
- **Subscriptions:** Stripe checkout, customer portal, and subscription management
- **Email notifications:** SMTP support for app emails such as budget alerts and verification
- **Auth:** sign-up, sign-in, email verification, and password reset flows

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion |
| Backend | Next.js API routes (`src/app/api`) in TypeScript |
| Database | Supabase (PostgreSQL) |
| Integrations | Plaid (bank data), Stripe (subscriptions), OpenAI (optional AI features), Nodemailer/SMTP (email) |
| Auth | Supabase Auth, with Clerk available as an option |
| Monitoring | Sentry |
| Hosting | Vercel (see `vercel.json`, including a daily budget monitor cron) |

## Getting Started

### Prerequisites

- Node.js 20 or later
- A Supabase project
- Plaid API credentials (Sandbox for development)
- Optional: Stripe, OpenAI, SMTP, and Sentry credentials for those features

### Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/vncprograms/core-finance.git
   cd core-finance
   npm install
   ```

2. Create your local environment file from the example and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   Supabase and Plaid variables are required. Stripe, OpenAI, SMTP, and Sentry are optional. `env-template.txt` lists additional optional variables.

3. Set up the database by running the SQL schema files in [`supabase/sql/`](supabase/sql) and [`supabase/migrations/`](supabase/migrations) in the Supabase SQL editor.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

For testing Plaid with production credentials, see [`docs/PLAID_PRODUCTION_TESTING.md`](docs/PLAID_PRODUCTION_TESTING.md).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server with Turbopack |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Type-check with `tsc` |

## How It Works

1. The user signs in.
2. The user links a bank account through Plaid.
3. Transactions are synced and saved to Supabase.
4. Budgets are created and spending is calculated against them.
5. The dashboard and category pages show summaries and breakdowns.

## Project Structure

```text
src/
  app/            # App Router pages and API routes (src/app/api)
  components/     # UI components (dashboard, budget, accounts, bills, chat)
  contexts/       # Shared app state (auth, financial data, subscriptions)
  hooks/          # Budget and financial data hooks
  lib/            # Plaid, Stripe, Supabase, email, and AI service logic
  middleware.ts   # Request middleware
supabase/
  migrations/     # Timestamped database migrations
  sql/            # Schema and setup SQL files
docs/             # Setup and testing guides
public/           # Static assets and PWA manifest
.env.example      # Environment variable template
EXPLANATION.md    # Short plain-language project overview
```
