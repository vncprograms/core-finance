import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await (supabase as any)
      .from('budget_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows
      console.error('Error fetching user location:', error);
      return NextResponse.json({ error: 'Failed to fetch location' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ 
        location: null,
        taxProfile: null
      });
    }

    return NextResponse.json({
      location: {
        country: data.country || 'USA',
        state: data.state,
        city: data.city,
        zipCode: data.zip_code
      },
      taxProfile: {
        annualIncome: data.annual_income || 0,
        filingStatus: data.filing_status || 'single',
        numDependents: data.num_dependents || 0,
        retirement401k: data.retirement_401k || 0,
        hsaContribution: data.hsa_contribution || 0,
        otherDeductions: data.other_deductions || 0
      }
    });
  } catch (error) {
    console.error('User location API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { location, taxProfile } = body;

    console.log(`Updating location for user ${user.id}`);

    const { data, error } = await (supabase as any)
      .from('budget_preferences')
      .upsert({
        user_id: user.id,
        country: location.country || 'USA',
        state: location.state,
        city: location.city,
        zip_code: location.zipCode,
        annual_income: taxProfile.annualIncome,
        filing_status: taxProfile.filingStatus,
        num_dependents: taxProfile.numDependents,
        retirement_401k: taxProfile.retirement401k,
        hsa_contribution: taxProfile.hsaContribution,
        other_deductions: taxProfile.otherDeductions,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving user location:', error);
      return NextResponse.json({ error: 'Failed to save location' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      location: {
        country: data.country,
        state: data.state,
        city: data.city,
        zipCode: data.zip_code
      },
      taxProfile: {
        annualIncome: data.annual_income,
        filingStatus: data.filing_status,
        numDependents: data.num_dependents,
        retirement401k: data.retirement_401k,
        hsaContribution: data.hsa_contribution,
        otherDeductions: data.other_deductions
      }
    });
  } catch (error) {
    console.error('User location save error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

