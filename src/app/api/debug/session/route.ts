import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  try {
    const { createServerSupabaseClient } = await import('@/lib/supabase');
    const authHeader = request.headers.get('authorization');

    return NextResponse.json({
      hasAuthHeader: !!authHeader,
      authHeaderPreview: authHeader ? `${authHeader.substring(0, 20)}...` : null,
      host: request.headers.get('host'),
      origin: request.headers.get('origin'),
      cookies: request.cookies.getAll().map(c => ({ name: c.name, hasValue: !!c.value })),
      ...(authHeader ? await (async () => {
        try {
          const supabase = createServerSupabaseClient(authHeader);
          const { data: { user }, error } = await supabase.auth.getUser();
          return { userAuthenticated: !!user, userId: user?.id, userEmail: user?.email, authError: error?.message };
        } catch (e) {
          return { userAuthenticated: false, authError: e instanceof Error ? e.message : 'error' };
        }
      })() : {}),
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'error' }, { status: 500 });
  }
}
