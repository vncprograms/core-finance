# Project Explanation (Simple)

This project is a full-stack personal finance web app.

## What it does

- Connects bank accounts (Plaid)
- Imports transactions and account balances
- Shows spending, income, net flow, and budget tracking
- Lets users create budgets by category and month
- Uses AI endpoints for optional financial insights

## Frontend

- Built with Next.js (App Router) + React + TypeScript
- Main UI pages include dashboard, transactions, budgets, and settings
- Uses reusable components and context hooks for shared app state

## Backend

- API routes are in `src/app/api/...`
- Handles auth checks, transaction sync, budgets, alerts, and integrations
- Server logic is written in TypeScript

## Database

- Uses Supabase (Postgres)
- Main data includes users, accounts, transactions, budget categories, and budgets
- SQL schema/migration files are included in the repo

## Integrations

- Plaid for financial account + transaction data
- Stripe for subscription/payment flows
- SMTP email support for app notifications
- Optional OpenAI-powered analysis endpoints

## Typical flow

1. User signs in
2. User links bank account
3. Transactions are synced and saved
4. Budgets are created and spending is calculated
5. Dashboard and category pages display summaries and breakdowns

## Notes

- This class version is sanitized for non-proprietary sharing.
- Use `.env.example` as a guide for required environment variables.
