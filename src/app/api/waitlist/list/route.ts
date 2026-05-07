import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const secretToken = process.env.WAITLIST_LAUNCH_TOKEN;

    if (!secretToken || token !== secretToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }

    const { data: entries, error } = await supabaseAdmin
      .from('waitlist')
      .select('id, email, name, referral_source, position, invited, invited_at, signed_up, signed_up_at, created_at, updated_at')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching waitlist:', error);
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return NextResponse.json({ 
          error: 'Waitlist table does not exist. Please run waitlist-schema.sql in Supabase.',
          entries: []
        }, { status: 200 });
      }
      return NextResponse.json({ error: 'Failed to fetch waitlist', details: error.message }, { status: 500 });
    }

    const entriesWithPosition = entries?.map((entry, index) => ({
      ...entry,
      position: entry.position || index + 1
    })) || [];

    return NextResponse.json({
      total: entriesWithPosition.length,
      entries: entriesWithPosition
    });

  } catch (error: any) {
    console.error('Waitlist list error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message 
    }, { status: 500 });
  }
}
