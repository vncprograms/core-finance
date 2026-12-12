# Testing Plaid Production

You now have production access. Use this guide to test with real banks and the production API.

## 1. Get production credentials

In [Plaid Dashboard](https://dashboard.plaid.com/) → **Team Settings** → **Keys**:

- Copy **Production** **Client ID** and **Secret** (not Sandbox).

## 2. Configure environment

### Local testing

In `.env.local`:

```bash
PLAID_ENV=production
PLAID_CLIENT_ID=<your-production-client-id>
PLAID_SECRET=<your-production-secret>

# So link tokens and webhooks use the right base URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

For OAuth-based institutions, also set:

```bash
PLAID_REDIRECT_URI=http://localhost:3000/oauth-redirect
```

Restart the dev server after changing env vars.

### Deployed / staging

Use the same vars in your host (e.g. Vercel):

- `PLAID_ENV=production`
- `PLAID_CLIENT_ID` / `PLAID_SECRET` = production keys
- `NEXT_PUBLIC_APP_URL` = your deployed URL (e.g. `https://yourapp.vercel.app`)
- `PLAID_REDIRECT_URI` = `https://yourapp.vercel.app/oauth-redirect` if you use OAuth redirect

## 3. What was fixed for production

- **create-link-token** now uses `PLAID_ENV` for the Plaid API base URL, so production credentials hit `production.plaid.com`.
- **plaid-config** does not use sandbox client id/secret when `PLAID_ENV=production`.
- With `PLAID_ENV=production`, the app **requires** `PLAID_CLIENT_ID` and `PLAID_SECRET`; it will not fall back to sandbox.

## 4. How to test

1. **Link token + Connect flow**
   - Log in, go to **Accounts** (`/accounts`).
   - Click **Connect Bank Account**.
   - You should see Plaid Link in production mode and be able to pick a real institution and sign in with real credentials.
   - After connecting, accounts and initial transactions should appear.

2. **Token exchange and storage**
   - After Link success, `POST /api/plaid/exchange-token` runs.
   - It uses `plaidClient` from `plaid-config` (production when `PLAID_ENV=production`).
   - Check your DB (e.g. `plaid_items` and related tables) to confirm items and accounts are stored.

3. **Transactions**
   - Use **Transactions** (or wherever you show them) and confirm they match the connected account.
   - If you use a sync job, run it and confirm new transactions are pulled from production.

4. **Webhooks** (if you use them)
   - In Plaid Dashboard → **Developers** → **Webhooks**, set the production webhook URL to:
     - `https://<your-domain>/api/plaid/webhook`
   - Ensure `NEXT_PUBLIC_APP_URL` (and any host config) matches that domain so the app generates the same URL.

## 5. Production checklist from Plaid Link docs

From the **Link Web SDK** docs, these matter when you go to production:

| Item | Why it matters |
|------|----------------|
| **CSP `connect-src`** | Link in the browser talks to **`https://production.plaid.com/`** in production, and **`https://sandbox.plaid.com`** in sandbox. If you use a Content-Security-Policy, `connect-src` must include the right host. Your commented CSP in `next.config.ts` uses `https://api.plaid.com` — for **production** use `https://production.plaid.com/` instead. |
| **CSP `script-src` / `frame-src`** | Must allow `https://cdn.plaid.com` so the Link script and iframe can load. Your commented CSP already includes these. |
| **Link token** | Your backend creates it with the correct env; no extra step. |
| **OAuth** | If you support OAuth institutions, set `PLAID_REDIRECT_URI` to your app’s redirect URL (e.g. `https://yourdomain.com/oauth-redirect`). |
| **SDK from cdn.plaid.com** | `react-plaid-link` loads Link from `https://cdn.plaid.com`; no change needed. |

If you re-enable security headers in `next.config.ts`, use a production-aware CSP for Plaid, for example:

```txt
connect-src 'self' https://*.supabase.co https://api.stripe.com https://production.plaid.com/;
frame-src https://js.stripe.com https://cdn.plaid.com;
script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://cdn.plaid.com;
```

For sandbox, use `https://sandbox.plaid.com` in `connect-src` instead of `https://production.plaid.com/`.

## 6. Useful checks

- **Server logs**: “Creating Plaid link token for user: … env: production” confirms production is used.
- **Plaid Dashboard**: **Logs** / **API** view shows production requests.
- **Errors**: If you see `invalid_api_keys` or `INVALID_CREDENTIALS`, confirm production keys and that no sandbox keys are still in use for this app env.

## 7. Switching back to sandbox

Set (or leave) in `.env.local`:

```bash
PLAID_ENV=sandbox
PLAID_CLIENT_ID=<sandbox-client-id>
PLAID_SECRET=<sandbox-secret>
```

If `PLAID_CLIENT_ID` and `PLAID_SECRET` are missing in non-production, the app may still use built-in sandbox defaults for local dev.
