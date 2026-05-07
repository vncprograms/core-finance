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
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }
    const { data: allEntries, error } = await supabaseAdmin
      .from('waitlist')
      .select('id, signed_up, created_at');

    if (error) {
      console.error('Error fetching waitlist:', error);
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return NextResponse.json({ 
          error: 'Waitlist table does not exist. Please run waitlist-schema.sql in Supabase.',
          total: 0,
          pending: 0,
          signedUp: 0
        }, { status: 200 }); // Return 200 but with error message
      }
      return NextResponse.json({ error: 'Failed to fetch stats', details: error.message }, { status: 500 });
    }

    const total = allEntries?.length || 0;
    const pending = allEntries?.filter(entry => !entry.signed_up).length || 0;
    const signedUp = total - pending;

    console.log(`Waitlist stats: total=${total}, pending=${pending}, signedUp=${signedUp}`);

    return NextResponse.json({
      total,
      pending,
      signedUp
    });

  } catch (error: any) {
    console.error('Waitlist stats error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message 
    }, { status: 500 });
  }
}
