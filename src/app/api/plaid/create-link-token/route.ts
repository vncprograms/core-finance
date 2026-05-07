import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Products, CountryCode } from 'plaid';
import {
  plaidClient,
  PLAID_ENV,
  PLAID_CLIENT_ID,
  PLAID_SECRET,
  getPlaidProductsFromEnv,
} from '@/lib/plaid-config';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase env: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json(
        { error: 'Server configuration error. Missing Supabase environment variables.' },
        { status: 500 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let body: any = {};
    try { body = await req.json(); } catch {  }
    const relinkItemId: string | undefined = body?.item_id;

    if (!PLAID_CLIENT_ID || !PLAID_SECRET) {
      console.error('Missing Plaid credentials:', {
        clientId: PLAID_CLIENT_ID ? 'present' : 'MISSING PLAID_CLIENT_ID',
        secret: PLAID_SECRET ? 'present' : 'MISSING PLAID_SECRET',
        env: PLAID_ENV,
      });
      return NextResponse.json(
        {
          error: 'Connection Failed',
          message: 'Plaid is not configured. Add PLAID_CLIENT_ID and PLAID_SECRET to your environment (e.g. .env.local) and restart the server.',
        },
        { status: 503 }
      );
    }

    const productsEnv = getPlaidProductsFromEnv();
    const hasTransactions = productsEnv.includes('transactions');
    const hasAuth = productsEnv.includes('auth');
    const products: Products[] = [];
    if (hasAuth) products.push(Products.Auth);
    if (!hasAuth && hasTransactions) products.push(Products.Transactions);

    const PLACEHOLDER_PATTERNS = [
      'your-render-app', 'your-app', 'example.com', 'localhost',
      '127.0.0.1', 'placeholder', 'yourapp', 'YOUR_', 'your_',
    ];
    const isPlaceholder = (url: string) =>
      !url || PLACEHOLDER_PATTERNS.some(p => url.toLowerCase().includes(p.toLowerCase()));

    const rawAppUrl = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
    const appUrl = (!isPlaceholder(rawAppUrl) && rawAppUrl.startsWith('https://')) ? rawAppUrl : '';

    if (!appUrl && PLAID_ENV !== 'sandbox') {
      console.warn('NEXT_PUBLIC_APP_URL is not set to a valid production HTTPS URL. Set it to e.g. https://www.usecorefinance.com in your Vercel environment variables.');
    }

    const linkTokenParams: any = {
      user: { client_user_id: user.id },
      client_name: 'Core Finance',
      products: products.length > 0 ? products : [Products.Auth],
      country_codes: [CountryCode.Us],
      language: 'en',
      webhook: appUrl ? `${appUrl}/api/plaid/webhook` : undefined,
    };

    if (hasTransactions && !products.includes(Products.Transactions)) {
      linkTokenParams.required_if_supported_products = [Products.Transactions];
    }

    let redirectUri: string | undefined;
    const plaidRedirectUri = process.env.PLAID_REDIRECT_URI?.trim();
    if (plaidRedirectUri && plaidRedirectUri.startsWith('https://') && !isPlaceholder(plaidRedirectUri)) {
      redirectUri = plaidRedirectUri;
    }

    if (redirectUri && PLAID_ENV !== 'sandbox') {
      linkTokenParams.redirect_uri = redirectUri;
      console.log('Plaid OAuth redirect URI:', redirectUri);
    }

    if (relinkItemId) {
      const { supabaseAdmin: sa } = await import('@/lib/supabase');
      const adminClient = sa;
      if (!adminClient) {
        return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
      }
      const { data: item } = await (adminClient as any)
        .from('plaid_items')
        .select('access_token')
        .eq('user_id', user.id)
        .eq('item_id', relinkItemId)
        .single();

      if (!item?.access_token) {
        return NextResponse.json({ error: 'Item not found' }, { status: 404 });
      }

      const relinkParams: any = {
        user: { client_user_id: user.id },
        client_name: 'Core Finance',
        access_token: item.access_token,
        country_codes: [CountryCode.Us],
        language: 'en',
      };
      if (redirectUri) relinkParams.redirect_uri = redirectUri;

      try {
        const itemInfo = await plaidClient.itemGet({ access_token: item.access_token });
        const existing = new Set<string>([
          ...((itemInfo.data.item.products as string[]) || []),
          ...(((itemInfo.data.item as any).consented_products as string[]) || []),
          ...(((itemInfo.data.item as any).billed_products as string[]) || []),
        ]);

        const additional: Products[] = [];
        if (hasTransactions && !existing.has('transactions')) {
          additional.push(Products.Transactions);
        }
        if (hasAuth && !existing.has('auth')) {
          additional.push(Products.Auth);
        }
        if (additional.length > 0) {
          relinkParams.additional_consented_products = additional;
        }
      } catch (probeErr) {
        console.warn('itemGet probe failed during relink token creation:', probeErr);
        if (hasTransactions) {
          relinkParams.additional_consented_products = [Products.Transactions];
        }
      }

      const relinkResponse = await plaidClient.linkTokenCreate(relinkParams);
      return NextResponse.json({ link_token: relinkResponse.data.link_token });
    }

    const linkTokenResponse = await plaidClient.linkTokenCreate(linkTokenParams);

    return NextResponse.json({
      link_token: linkTokenResponse.data.link_token,
    });
  } catch (error) {
    console.error('Error creating link token:', error);
    if (error && typeof error === 'object' && 'response' in error) {
      const plaidData = (error as any).response?.data;
      console.error('Plaid API response:', plaidData);
      const plaidMessage = plaidData?.error_message || plaidData?.error_code;
      if (plaidMessage) {
        return NextResponse.json(
          { error: 'Connection Failed', message: `Plaid: ${plaidMessage}` },
          { status: 502 }
        );
      }
    }
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Connection Failed', message: msg || 'Failed to create link token. Check server logs.' },
      { status: 500 }
    );
  }
}
