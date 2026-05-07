
import { SupabaseClient } from '@supabase/supabase-js';
import { supabaseAdmin as sharedAdmin } from './supabase';

function getSupabaseAdmin(): SupabaseClient {
  if (!sharedAdmin) {
    throw new Error('Supabase admin client not available. Set SUPABASE_SERVICE_ROLE_KEY in your environment.');
  }
  return sharedAdmin;
}

export interface PlaidAccount {
  id: string;
  name: string;
  official_name?: string;
  type: string;
  subtype: string;
  mask?: string;
  institution_name?: string;
  institution_logo?: string;
  institution_color?: string;
  created_at?: string;
  last_synced?: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null;
  };
}

export interface PlaidTransaction {
  id: string;
  amount: number;
  date: string;
  name: string;
  category: string[];
  merchant_name?: string;
  account_id: string;
}

interface DatabaseAccount {
  plaid_account_id: string;
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null;
  mask: string | null;
  available_balance: number | string | null;
  current_balance: number | string | null;
  iso_currency_code: string;
  institution_name?: string | null;
  institution_logo?: string | null;
  institution_color?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface LegacyDatabaseAccount {
  account_id: string;
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null;
  mask: string | null;
  available_balance: number | string | null;
  current_balance: number | string | null;
  iso_currency_code: string | null;
}

function toNumericOrNull(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getDisplayBalance(
  _type: string,
  currentBalance: number | string | null | undefined,
  availableBalance: number | string | null | undefined
): number {
  const current = toNumericOrNull(currentBalance);
  const available = toNumericOrNull(availableBalance);

  if (current === 0 && available !== null && available !== 0) {
    return available;
  }

  return current ?? available ?? 0;
}

interface DatabaseTransaction {
  transaction_id: string;
  user_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  merchant_name: string | null;
  
  category: string[] | string | null;
  pending: boolean;
  iso_currency_code: string;
}


export function coerceTransactionCategory(value: unknown): string[] {
  if (Array.isArray(value)) return (value as unknown[]).map(String).filter(Boolean);
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s) return [];
    if (s.startsWith('[')) {
      try {
        const p = JSON.parse(s) as unknown;
        return Array.isArray(p) ? p.map(String).filter(Boolean) : [s];
      } catch {
        return [s];
      }
    }
    return [s];
  }
  return [];
}


export async function savePlaidItem(
  userId: string,
  itemId: string,
  accessToken: string,
  accounts: any[]
) {
  try {
    console.log('savePlaidItem called with userId:', userId, 'itemId:', itemId);
    const supabase = getSupabaseAdmin();
    console.log('Supabase client obtained, upserting plaid_items...');
    
    const { data, error } = await (supabase as any)
      .from('plaid_items')
      .upsert({
        user_id: userId,
        item_id: itemId,
        access_token: accessToken,
        accounts: accounts,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'item_id'
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase upsert error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw new Error(`Failed to save Plaid item: ${error.message || JSON.stringify(error)}`);
    }

    console.log('Plaid item saved successfully');
    return data;
  } catch (error) {
    console.error('savePlaidItem function error:', error);
    throw error;
  }
}


export async function getPlaidItems(userId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await (supabase as any)
    .from('plaid_items')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching Plaid items:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    throw new Error(`Failed to fetch Plaid items: ${error.message || JSON.stringify(error)}`);
  }

  return data || [];
}


function isMissingPlaidItemsStatusColumn(error: { message?: string } | null | undefined): boolean {
  const m = (error?.message || '').toLowerCase();
  return m.includes('status') && m.includes('plaid_items') && (m.includes('schema cache') || m.includes('column'));
}


export async function updatePlaidItemStatus(userId: string, accessToken: string, status: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await (supabase as any)
    .from('plaid_items')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('access_token', accessToken);

  if (error) {
    if (isMissingPlaidItemsStatusColumn(error)) {
      console.warn(
        'plaid_items.status column missing; skipping status persistence. Apply migration: supabase/migrations/20260418120000_plaid_items_add_status_institution.sql'
      );
      return;
    }
    console.warn('Failed to update Plaid item status:', error.message);
  }
}


export async function saveAccounts(userId: string, accounts: PlaidAccount[]) {
  try {
    console.log('saveAccounts called with userId:', userId, 'accountCount:', accounts.length);
    const buildAccountRow = (account: PlaidAccount, includeInstitution: boolean) => ({
      user_id: userId,
      plaid_account_id: account.id,
      name: account.name,
      official_name: account.official_name || null,
      type: account.type,
      subtype: account.subtype || null,
      mask: account.mask || null,
      ...(includeInstitution && account.institution_name ? { institution_name: account.institution_name } : {}),
      ...(includeInstitution && account.institution_logo ? { institution_logo: account.institution_logo } : {}),
      ...(includeInstitution && account.institution_color ? { institution_color: account.institution_color } : {}),
      available_balance: account.balances.available,
      current_balance:
        account.balances.current === 0 && account.balances.available !== null && account.balances.available !== 0
          ? account.balances.available
          : account.balances.current ?? account.balances.available ?? 0,
      iso_currency_code: account.balances.iso_currency_code || 'USD',
      updated_at: new Date().toISOString()
    });

    let accountsToInsert = accounts.map(account => buildAccountRow(account, true));

    const legacyAccountsToInsert = accounts.map(account => ({
      user_id: userId,
      account_id: account.id,
      name: account.name,
      official_name: account.official_name || null,
      type: account.type,
      subtype: account.subtype || null,
      mask: account.mask || null,
      available_balance: account.balances.available,
      current_balance:
        account.balances.current === 0 && account.balances.available !== null && account.balances.available !== 0
          ? account.balances.available
          : account.balances.current ?? account.balances.available ?? 0,
      iso_currency_code: account.balances.iso_currency_code || 'USD',
      updated_at: new Date().toISOString()
    }));

    const supabase = getSupabaseAdmin();
    console.log('Supabase client obtained, upserting accounts...');

    let { data, error } = await (supabase as any)
      .from('accounts')
      .upsert(accountsToInsert, {
        onConflict: 'plaid_account_id'
      })
      .select();

    if (error && (error.message?.includes('institution_name') || error.message?.includes('institution_logo') || error.message?.includes('institution_color') || error.message?.includes('schema cache'))) {
      console.warn('Institution columns not in DB schema, retrying without them');
      accountsToInsert = accounts.map(account => buildAccountRow(account, false));
      const retry = await (supabase as any)
        .from('accounts')
        .upsert(accountsToInsert, { onConflict: 'plaid_account_id' })
        .select();
      data = retry.data;
      error = retry.error;
    }

    if (!error) {
      console.log(`Successfully saved ${data?.length || 0} accounts`);
      return data;
    }

    if (error.code === '42P10') {
      console.warn('accounts upsert conflict target missing, falling back to manual upsert');
      const saved: any[] = [];

      for (const account of accountsToInsert) {
        const { data: existing, error: existingError } = await (supabase as any)
          .from('accounts')
          .select('id')
          .eq('user_id', userId)
          .eq('plaid_account_id', account.plaid_account_id)
          .maybeSingle();

        if (existingError) {
          throw new Error(`Failed checking existing account: ${existingError.message}`);
        }

        if (existing?.id) {
          const { data: updated, error: updateError } = await (supabase as any)
            .from('accounts')
            .update(account)
            .eq('id', existing.id)
            .select()
            .single();

          if (updateError) {
            throw new Error(`Failed updating account: ${updateError.message}`);
          }

          saved.push(updated);
        } else {
          const { data: inserted, error: insertError } = await (supabase as any)
            .from('accounts')
            .insert(account)
            .select()
            .single();

          if (insertError) {
            throw new Error(`Failed inserting account: ${insertError.message}`);
          }

          saved.push(inserted);
        }
      }

      console.log(`Successfully saved ${saved.length} accounts via manual upsert`);
      return saved;
    }

    if (error.code === '42P01') {
      console.warn('accounts table not found, falling back to plaid_accounts table');
      const saved: any[] = [];

      for (const account of legacyAccountsToInsert) {
        const { data: existing, error: existingError } = await (supabase as any)
          .from('plaid_accounts')
          .select('id')
          .eq('user_id', userId)
          .eq('account_id', account.account_id)
          .maybeSingle();

        if (existingError) {
          throw new Error(`Failed checking existing legacy account: ${existingError.message}`);
        }

        if (existing?.id) {
          const { data: updated, error: updateError } = await (supabase as any)
            .from('plaid_accounts')
            .update(account)
            .eq('id', existing.id)
            .select()
            .single();

          if (updateError) {
            throw new Error(`Failed updating legacy account: ${updateError.message}`);
          }

          saved.push(updated);
        } else {
          const { data: inserted, error: insertError } = await (supabase as any)
            .from('plaid_accounts')
            .insert(account)
            .select()
            .single();

          if (insertError) {
            throw new Error(`Failed inserting legacy account: ${insertError.message}`);
          }

          saved.push(inserted);
        }
      }

      console.log(`Successfully saved ${saved.length} accounts to legacy table`);
      return saved;
    }

    console.error('Supabase upsert error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error details:', JSON.stringify(error, null, 2));
    throw new Error(`Failed to save accounts: ${error.message || JSON.stringify(error)}`);
  } catch (error) {
    console.error('saveAccounts function error:', error);
    throw error;
  }
}


export async function updateAccountsBalances(
  userId: string,
  updates: Array<{ plaid_account_id: string; current_balance: number | null; available_balance: number | null }>
) {
  if (updates.length === 0) return;
  const supabase = getSupabaseAdmin();
  for (const u of updates) {
    await (supabase as any)
      .from('accounts')
      .update({
        current_balance: u.current_balance,
        available_balance: u.available_balance,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('plaid_account_id', u.plaid_account_id);
  }
}


export async function getAccounts(userId: string): Promise<PlaidAccount[]> {
  try {
    console.log('getAccounts called with userId:', userId);
    const supabase = getSupabaseAdmin();
    console.log('Supabase client obtained, querying accounts table...');
    
    const { data, error } = await (supabase as any)
      .from('accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error && error.code !== '42P01') {
      console.error('Supabase query error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw new Error(`Failed to fetch accounts: ${error.message || JSON.stringify(error)}`);
    }

    if (error?.code === '42P01') {
      console.warn('accounts table not found, reading from plaid_accounts fallback');
      const { data: legacyData, error: legacyError } = await (supabase as any)
        .from('plaid_accounts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (legacyError) {
        console.error('Legacy query error:', legacyError);
        throw new Error(`Failed to fetch accounts: ${legacyError.message || JSON.stringify(legacyError)}`);
      }

      return (legacyData || []).map((account: LegacyDatabaseAccount) => ({
        id: account.account_id,
        name: account.name,
        official_name: account.official_name || undefined,
        type: account.type,
        subtype: account.subtype || '',
        mask: account.mask || undefined,
        balances: {
          available: toNumericOrNull(account.available_balance),
          current: getDisplayBalance(account.type, account.current_balance, account.available_balance),
          iso_currency_code: account.iso_currency_code || 'USD'
        }
      }));
    }

    console.log(`Query successful, found ${data?.length || 0} accounts`);

    return (data || []).map((account: DatabaseAccount) => ({
      id: account.plaid_account_id,
      name: account.name,
      official_name: account.official_name || undefined,
      type: account.type,
      subtype: account.subtype,
      mask: account.mask || undefined,
      institution_name: account.institution_name || undefined,
      institution_logo: account.institution_logo || undefined,
      institution_color: account.institution_color || undefined,
      created_at: account.created_at || undefined,
      last_synced: account.updated_at || undefined,
      balances: {
        available: toNumericOrNull(account.available_balance),
        current: getDisplayBalance(account.type, account.current_balance, account.available_balance),
        iso_currency_code: account.iso_currency_code
      }
    }));
  } catch (error) {
    console.error('getAccounts function error:', error);
    throw error;
  }
}


export async function deleteAccount(userId: string, accountId: string) {
  const supabase = getSupabaseAdmin();

  await (supabase as any)
    .from('transactions')
    .delete()
    .eq('user_id', userId)
    .eq('account_id', accountId);

  const { error } = await (supabase as any)
    .from('accounts')
    .delete()
    .eq('user_id', userId)
    .eq('plaid_account_id', accountId);

  if (!error) {
    const { data: remainingAccounts } = await (supabase as any)
      .from('accounts')
      .select('plaid_account_id')
      .eq('user_id', userId);
    const remainingIds = new Set((remainingAccounts || []).map((a: { plaid_account_id: string }) => a.plaid_account_id));

    const { data: items } = await (supabase as any)
      .from('plaid_items')
      .select('item_id, accounts')
      .eq('user_id', userId);
    if (items && Array.isArray(items)) {
      for (const item of items) {
        const accounts = item.accounts || [];
        const itemAccountIds = accounts.map((a: { id?: string }) => a.id).filter(Boolean);
        const hadDeletedAccount = itemAccountIds.includes(accountId);
        const anyRemaining = itemAccountIds.some((id: string) => remainingIds.has(id));
        if (hadDeletedAccount && !anyRemaining) {
          await (supabase as any)
            .from('plaid_items')
            .delete()
            .eq('user_id', userId)
            .eq('item_id', item.item_id);
        }
      }
    }
    return;
  }

  if (error.code === '42P01') {
    const { error: legacyError } = await (supabase as any)
      .from('plaid_accounts')
      .delete()
      .eq('user_id', userId)
      .eq('account_id', accountId);

    if (!legacyError) {
      return;
    }

    console.error('Error deleting legacy account:', legacyError);
    throw new Error('Failed to delete account');
  }

  console.error('Error deleting account:', error);
  throw new Error('Failed to delete account');
}


export async function deleteAllAccounts(userId: string) {
  const supabase = getSupabaseAdmin();

  const { error: txError } = await (supabase as any)
    .from('transactions')
    .delete()
    .eq('user_id', userId);
  if (txError && txError.code !== '42P01') {
    console.warn('deleteAllAccounts: transactions delete failed (continuing):', txError.message);
  }

  const { error } = await (supabase as any)
    .from('accounts')
    .delete()
    .eq('user_id', userId);

  if (error && error.code === '42P01') {
    const { error: legacyError } = await (supabase as any)
      .from('plaid_accounts')
      .delete()
      .eq('user_id', userId);
    if (legacyError) {
      console.error('Error deleting legacy accounts:', legacyError);
      throw new Error('Failed to delete accounts');
    }
  } else if (error) {
    console.error('Error deleting accounts:', error);
    throw new Error('Failed to delete accounts');
  }

  const { error: itemsError } = await (supabase as any)
    .from('plaid_items')
    .delete()
    .eq('user_id', userId);
  if (itemsError) {
    console.warn('deleteAllAccounts: plaid_items delete failed (non-fatal):', itemsError.message);
  }
}


function normalizeMerchantName(name: string): string {
  return name
    .toUpperCase()
    .replace(/\b(INC|LLC|LTD|CORP|CO|COMPANY|GROUP|HOLDINGS|ENTERPRISES?)\b/g, '')
    .replace(/[#*]\d+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}


function transactionFingerprint(input: {
  date: string;
  amount: number | string;
  name?: string | null;
  merchant_name?: string | null;
}): string {
  const date = String(input.date || '').slice(0, 10);
  const amount = Number(input.amount);
  const amountKey = Number.isFinite(amount) ? amount.toFixed(2) : String(input.amount || '');
  const name = normalizeMerchantName(input.merchant_name || input.name || '');
  return `${date}|${amountKey}|${name}`;
}


export function inferCategoryFromName(name: string, amount: number): string[] {
  const upper = normalizeMerchantName(name);

  if (upper.includes('ACH DEPOSIT') || upper.includes('ACH DEP') || upper.includes('DIRECT DEP')) return ['Income'];
  if (upper.includes('PAYROLL') || upper.includes('SALARY') || upper.includes('DIRECT DEPOSIT')) return ['Income'];
  if (upper.includes('WIRE TRANSFER') && amount < 0) return ['Income'];
  if (upper.includes('ACH CREDIT') || upper.includes('ACH PAYMENT')) return amount < 0 ? ['Income'] : ['Financial'];
  if (upper.includes('TAX REFUND') || upper.includes('IRS TREAS')) return ['Income'];
  if (upper.includes('UNEMPLOYMENT') || upper.includes('SSA TREAS') || upper.includes('SOC SEC')) return ['Income'];

  const foodPatterns = [
    'STARBUCKS', 'MCDONALD', 'CHIPOTLE', 'DOORDASH', 'GRUBHUB', 'UBER EATS', 'POSTMATES',
    'DUNKIN', 'SUBWAY', 'TACO BELL', 'BURGER KING', 'WENDY', 'CHICK-FIL-A', 'CHICKFILA',
    'PANERA', 'FIVE GUYS', 'IN-N-OUT', 'SHAKE SHACK', 'POPEYES', 'DOMINO', 'PIZZA HUT',
    'PAPA JOHN', 'LITTLE CAESARS', 'KFC', 'SONIC DRIVE', 'JACK IN THE BOX', 'WHATABURGER',
    'PANDA EXPRESS', 'OLIVE GARDEN', 'APPLEBEE', 'CHILI\'S', 'IHOP', 'DENNY', 'WAFFLE HOUSE',
    'CRACKER BARREL', 'OUTBACK', 'RED LOBSTER', 'TEXAS ROADHOUSE', 'LONGHORN',
    'WHOLE FOODS', 'TRADER JOE', 'KROGER', 'PUBLIX', 'SAFEWAY', 'ALBERTSON', 'ALDI',
    'COSTCO', 'SAM\'S CLUB', 'BJ\'S WHOLESALE', 'WEGMANS', 'HEB ', 'FOOD LION', 'PIGGLY',
    'SPROUTS', 'FRESH MARKET', 'HARRIS TEETER', 'GIANT FOOD', 'STOP AND SHOP', 'WINN DIXIE',
    'INSTACART', 'SEAMLESS', 'CAVIAR', 'GOPUFF', 'DASHPASS', 'JUST EAT', 'DELIVERY',
    'RESTAURANT', 'CAFE', 'COFFEE', 'BAKERY', 'DELI', 'PIZZERIA', 'SUSHI', 'THAI',
    'CHINESE FOOD', 'MEXICAN FOOD', 'INDIAN FOOD', 'STEAKHOUSE', 'GRILL', 'BUFFET',
    'SMOOTHIE', 'JAMBA', 'JUICE BAR', 'FROZEN YOGURT', 'ICE CREAM', 'BASKIN',
    'NOODLES', 'RAMEN', 'PHO', 'WOK', 'HIBACHI', 'TERIYAKI', 'BREWERY', 'TAPHOUSE',
    'GROCERY', 'FOOD MART', 'SUPERMARKET', 'MARKET BASKET', 'FOOD DEPOT',
  ];
  if (foodPatterns.some(p => upper.includes(p))) return ['Food and Drink'];

  const transportPatterns = [
    'UBER ', 'UBER TRIP', 'LYFT', 'GAS ', 'SHELL ', 'CHEVRON', 'EXXON', 'BP ',
    'MOBIL', 'CITGO', 'SUNOCO', 'MARATHON', 'PHILLIPS 66', 'VALERO', 'CONOCO',
    'SPEEDWAY', 'RACETRAC', 'QUIKTRIP', 'WAWA', 'SHEETZ', 'CASEY',
    'PARKING', 'METER', 'GARAGE', 'LOT ', 'PARK MOBILE', 'SPOTHERO',
    'TOLL', 'E-ZPASS', 'FASTRAK', 'SUNPASS', 'PIKE PASS',
    'AUTO REPAIR', 'JIFFY LUBE', 'MIDAS', 'FIRESTONE', 'GOODYEAR', 'TIRE',
    'CAR WASH', 'OIL CHANGE', 'AUTOZONE', 'O\'REILLY', 'ADVANCE AUTO',
    'MTA', 'METRO', 'TRANSIT', 'BUS ', 'TRAIN ', 'SUBWAY FARE', 'RAIL',
    'BIRD SCOOTER', 'LIME ', 'REVEL',
  ];
  if (transportPatterns.some(p => upper.includes(p))) return ['Transportation'];

  const entertainmentPatterns = [
    'NETFLIX', 'SPOTIFY', 'HULU', 'DISNEY', 'YOUTUBE', 'APPLE MUSIC', 'APPLE TV',
    'HBO ', 'PARAMOUNT', 'PEACOCK', 'AMAZON PRIME', 'AUDIBLE', 'KINDLE',
    'XBOX', 'PLAYSTATION', 'NINTENDO', 'STEAM', 'EPIC GAMES', 'TWITCH',
    'CINEMA', 'MOVIE', 'AMC ', 'REGAL', 'FANDANGO', 'THEATER', 'THEATRE',
    'TICKETMASTER', 'STUBHUB', 'VIVID SEATS', 'EVENTBRITE', 'CONCERT',
    'BOWLING', 'GOLF', 'GYM', 'FITNESS', 'PLANET FITNESS', 'LA FITNESS',
    'CROSSFIT', 'ORANGE THEORY', 'EQUINOX', 'PELOTON', 'YMCA', 'ANYTIME FITNESS',
    'APPLE ARCADE', 'GOOGLE PLAY', 'APP STORE',
    'MUSEUM', 'ZOO ', 'AQUARIUM', 'AMUSEMENT', 'THEME PARK', 'SIX FLAGS',
    'DAVE AND BUSTER', 'TOPGOLF', 'ESCAPE ROOM', 'MINIATURE GOLF',
    'CRUNCHYROLL', 'FUNIMATION', 'CURIOSITY STREAM', 'MUBI',
  ];
  if (entertainmentPatterns.some(p => upper.includes(p))) return ['Entertainment'];

  const shoppingPatterns = [
    'AMAZON', 'WALMART', 'TARGET', 'BEST BUY', 'HOME DEPOT', 'LOWES', 'LOWE\'S',
    'IKEA', 'WAYFAIR', 'OVERSTOCK', 'BED BATH', 'POTTERY BARN', 'CRATE AND BARREL',
    'MACY', 'NORDSTROM', 'ROSS', 'TJ MAXX', 'TJMAXX', 'MARSHALLS', 'BURLINGTON',
    'OLD NAVY', 'GAP ', 'BANANA REPUBLIC', 'H&M', 'ZARA', 'FOREVER 21', 'SHEIN',
    'NIKE', 'ADIDAS', 'FOOT LOCKER', 'FINISH LINE', 'DICK\'S SPORTING',
    'APPLE STORE', 'MICROSOFT STORE', 'SAMSUNG',
    'ETSY', 'EBAY', 'POSHMARK', 'MERCARI', 'THRIFT',
    'DOLLAR TREE', 'DOLLAR GENERAL', 'FAMILY DOLLAR', 'FIVE BELOW',
    'BATH AND BODY', 'SEPHORA', 'ULTA', 'CVS', 'WALGREENS', 'RITE AID',
    'PET SMART', 'PETCO', 'CHEWY',
    'STAPLES', 'OFFICE DEPOT', 'MICHAEL\'S', 'HOBBY LOBBY', 'JOANN',
    'BOOKS-A-MILLION', 'BARNES AND NOBLE', 'HALF PRICE BOOKS',
    'TEMU', 'ALIEXPRESS', 'WISH',
  ];
  if (shoppingPatterns.some(p => upper.includes(p))) return ['Shopping'];

  const healthcarePatterns = [
    'PHARMACY', 'CVS PHARMACY', 'WALGREENS PHARMACY', 'RITE AID PHARMACY',
    'HOSPITAL', 'MEDICAL', 'DOCTOR', 'DR.', 'DENTIST', 'DENTAL', 'ORTHODONT',
    'OPTOMETRIST', 'EYE CARE', 'VISION', 'LENSCRAFTERS',
    'URGENT CARE', 'CLINIC', 'LAB ', 'LABORATORY', 'QUEST DIAG', 'LABCORP',
    'THERAPIST', 'THERAPY', 'MENTAL HEALTH', 'COUNSELING', 'PSYCHOLOG',
    'CHIROPRACT', 'PHYSICAL THERAPY', 'ACUPUNCTURE',
    'INSURANCE PREMIUM', 'HEALTH INSURANCE', 'BLUE CROSS', 'AETNA', 'CIGNA', 'UNITED HEALTH',
    'PRESCRIPTION', 'GOODRX', 'CAPSULE PHARMACY',
  ];
  if (healthcarePatterns.some(p => upper.includes(p))) return ['Healthcare'];

  const billsPatterns = [
    'RENT', 'MORTGAGE', 'ELECTRIC', 'WATER BILL', 'GAS BILL', 'SEWER',
    'COMCAST', 'XFINITY', 'VERIZON', 'AT&T', 'T-MOBILE', 'SPRINT', 'CRICKET',
    'SPECTRUM', 'COX ', 'CENTURYLINK', 'FRONTIER COMM',
    'INTERNET', 'WIFI', 'BROADBAND', 'CABLE TV',
    'DUKE ENERGY', 'SOUTHERN COMPANY', 'PACIFIC GAS', 'PG&E', 'CON EDISON',
    'NATIONAL GRID', 'DOMINION ENERGY', 'XCEL ENERGY',
    'WASTE MANAGEMENT', 'REPUBLIC SERVICES', 'TRASH',
    'HOME INSURANCE', 'RENTERS INSURANCE', 'AUTO INSURANCE', 'GEICO', 'STATE FARM',
    'PROGRESSIVE', 'ALLSTATE', 'USAA INSURANCE', 'LIBERTY MUTUAL', 'FARMERS INS',
    'ADT ', 'RING ', 'SIMPLISAFE', 'VIVINT',
    'LAWN', 'LANDSCAPING', 'PEST CONTROL', 'TERMINIX', 'ORKIN',
    'GOOGLE FIBER', 'STARLINK', 'MINT MOBILE', 'VISIBLE',
  ];
  if (billsPatterns.some(p => upper.includes(p))) return ['Bills and Utilities'];

  const travelPatterns = [
    'AIRLINE', 'DELTA AIR', 'UNITED AIR', 'AMERICAN AIR', 'SOUTHWEST', 'JETBLUE',
    'SPIRIT AIR', 'FRONTIER AIR', 'ALASKA AIR', 'HAWAIIAN AIR',
    'HOTEL', 'MARRIOTT', 'HILTON', 'HYATT', 'IHG', 'HOLIDAY INN', 'BEST WESTERN',
    'MOTEL', 'AIRBNB', 'VRBO', 'BOOKING.COM', 'EXPEDIA', 'KAYAK', 'TRIVAGO',
    'HERTZ', 'ENTERPRISE', 'AVIS', 'BUDGET RENT', 'NATIONAL CAR', 'TURO',
    'CRUISE', 'CARNIVAL', 'ROYAL CARIBBEAN', 'NORWEGIAN CRUISE',
    'TSA ', 'GLOBAL ENTRY', 'PASSPORT',
  ];
  if (travelPatterns.some(p => upper.includes(p))) return ['Travel'];

  const financialPatterns = [
    'COINBASE', 'ROBINHOOD', 'VENMO', 'ZELLE', 'CASHAPP', 'CASH APP',
    'PAYPAL', 'SQUARE', 'STRIPE',
    'WIRE TRANSFER', 'ACH WITHDRAWAL', 'ACH WITH', 'ACH DEBIT',
    'BANK FEE', 'OVERDRAFT', 'NSF FEE', 'SERVICE CHARGE', 'MONTHLY FEE',
    'CREDIT CARD PAYMENT', 'LOAN PAYMENT', 'STUDENT LOAN',
    'FIDELITY', 'VANGUARD', 'SCHWAB', 'E*TRADE', 'TD AMERITRADE', 'WEBULL',
    'CRYPTO', 'BITCOIN', 'ETHEREUM', 'BINANCE', 'KRAKEN', 'GEMINI',
    'INTEREST CHARGE', 'FINANCE CHARGE', 'LATE FEE',
    'TRANSFER TO', 'TRANSFER FROM', 'INTERNAL TRANSFER',
  ];
  if (financialPatterns.some(p => upper.includes(p))) return ['Financial'];

  const educationPatterns = [
    'TUITION', 'UNIVERSITY', 'COLLEGE', 'SCHOOL', 'STUDENT',
    'COURSERA', 'UDEMY', 'SKILLSHARE', 'MASTERCLASS', 'LINKEDIN LEARN',
    'TEXTBOOK', 'CHEGG', 'QUIZLET',
  ];
  if (educationPatterns.some(p => upper.includes(p))) return ['Other'];

  return ['Other'];
}


export async function saveTransactions(userId: string, transactions: PlaidTransaction[]) {
  try {
    console.log('saveTransactions called with userId:', userId, 'transactionCount:', transactions.length);

    let merchantMappings: Record<string, string> = {};
    try {
      const supabase = getSupabaseAdmin();
      const { data: mappings } = await (supabase as any)
        .from('merchant_category_mappings')
        .select('normalized_name, category')
        .eq('user_id', userId);
      if (mappings) {
        merchantMappings = Object.fromEntries(
          mappings.map((m: { normalized_name: string; category: string }) => [m.normalized_name, m.category])
        );
        if (Object.keys(merchantMappings).length > 0) {
          console.log(`Loaded ${Object.keys(merchantMappings).length} merchant category mappings for user ${userId}`);
        }
      }
    } catch {
    }

    const transactionsToInsertRaw = transactions.map(transaction => {
      let category = transaction.category;

      const hasValidCategory = Array.isArray(category) && category.length > 0 && category[0] !== 'Other';

      if (!hasValidCategory) {
        const merchantKey = (transaction.merchant_name || transaction.name || '').trim();
        const normalizedKey = normalizeMerchantName(merchantKey);
        if (normalizedKey && merchantMappings[normalizedKey]) {
          category = [merchantMappings[normalizedKey]];
        } else {
          category = inferCategoryFromName(transaction.name, transaction.amount);
        }
      }

      return {
        transaction_id: transaction.id,
        user_id: userId,
        account_id: transaction.account_id,
        amount: transaction.amount,
        date: transaction.date,
        name: transaction.name,
        merchant_name: transaction.merchant_name || null,
        category,
        pending: false,
        iso_currency_code: 'USD',
        updated_at: new Date().toISOString()
      };
    });

    const seenIds = new Set<string>();
    const seenFingerprints = new Set<string>();
    const transactionsToInsert = transactionsToInsertRaw.filter((tx) => {
      if (!tx.transaction_id) return false;
      const fp = transactionFingerprint(tx);
      if (seenIds.has(tx.transaction_id) || seenFingerprints.has(fp)) return false;
      seenIds.add(tx.transaction_id);
      seenFingerprints.add(fp);
      return true;
    });

    const supabase = getSupabaseAdmin();
    console.log('Supabase client obtained, upserting transactions...');

    if (transactionsToInsert.length > 0) {
      const dates = transactionsToInsert.map((t) => String(t.date).slice(0, 10)).filter(Boolean).sort();
      const minDate = dates[0];
      const maxDate = dates[dates.length - 1];
      if (minDate && maxDate) {
        const { data: existingRows, error: existingErr } = await (supabase as any)
          .from('transactions')
          .select('transaction_id, date, amount, name, merchant_name')
          .eq('user_id', userId)
          .gte('date', minDate)
          .lte('date', maxDate);

        if (existingErr) {
          console.warn('saveTransactions: failed reading existing transactions for dedupe:', existingErr.message);
        } else {
          const existingByFp = new Map<string, string>();
          for (const row of existingRows || []) {
            existingByFp.set(transactionFingerprint(row), String(row.transaction_id || ''));
          }
          const before = transactionsToInsert.length;
          const filtered = transactionsToInsert.filter((tx) => {
            const existingId = existingByFp.get(transactionFingerprint(tx));
            return !existingId || existingId === tx.transaction_id;
          });
          if (before !== filtered.length) {
            console.log(`saveTransactions: filtered ${before - filtered.length} reconnect-duplicate transaction(s) by fingerprint`);
          }
          transactionsToInsert.length = 0;
          transactionsToInsert.push(...filtered);
        }
      }
    }
    
    const { data, error } = await (supabase as any)
      .from('transactions')
      .upsert(transactionsToInsert, {
        onConflict: 'transaction_id'
      })
      .select();

    if (error) {
      console.error('Supabase upsert error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw new Error(`Failed to save transactions: ${error.message || JSON.stringify(error)}`);
    }

    console.log(`Successfully saved ${data?.length || 0} transactions`);
    return data;
  } catch (error) {
    console.error('saveTransactions function error:', error);
    throw error;
  }
}


export async function getTransactions(userId: string): Promise<PlaidTransaction[]> {
  try {
    console.log('getTransactions called with userId:', userId);
    const supabase = getSupabaseAdmin();
    console.log('Supabase client obtained, querying transactions table...');
    
    const { data, error } = await (supabase as any)
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) {
      console.error('Supabase query error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw new Error(`Failed to fetch transactions: ${error.message || JSON.stringify(error)}`);
    }

    console.log(`Query successful, found ${data?.length || 0} transactions`);

    return (data || []).map((transaction: DatabaseTransaction) => {
      let dateValue: string;
      if (typeof transaction.date === 'string' && transaction.date) {
        dateValue = transaction.date;
      } else {
        dateValue = new Date().toISOString().split('T')[0];
      }

      const categoryArr = coerceTransactionCategory(transaction.category);

      return {
        id: transaction.transaction_id,
        amount: transaction.amount,
        date: dateValue,
        name: transaction.name,
        category:
          categoryArr.length > 0 && categoryArr[0] !== "Other"
            ? categoryArr
            : inferCategoryFromName(transaction.name, transaction.amount),
        merchant_name: transaction.merchant_name || undefined,
        account_id: transaction.account_id,
      };
    });
  } catch (error) {
    console.error('getTransactions function error:', error);
    throw error;
  }
}


export async function deletePlaidItem(userId: string, itemId: string) {
  const supabase = getSupabaseAdmin();
  const { data: item } = await (supabase as any)
    .from('plaid_items')
    .select('accounts')
    .eq('user_id', userId)
    .eq('item_id', itemId)
    .single();

  if (item && item.accounts) {
    const accountIds = item.accounts.map((acc: any) => acc.id);
    
    await (supabase as any)
      .from('transactions')
      .delete()
      .eq('user_id', userId)
      .in('account_id', accountIds);

    await (supabase as any)
      .from('accounts')
      .delete()
      .eq('user_id', userId)
      .in('plaid_account_id', accountIds);
  }

  const { error } = await (supabase as any)
    .from('plaid_items')
    .delete()
    .eq('user_id', userId)
    .eq('item_id', itemId);

  if (error) {
    console.error('Error deleting Plaid item:', error);
    throw new Error('Failed to delete Plaid item');
  }
}

