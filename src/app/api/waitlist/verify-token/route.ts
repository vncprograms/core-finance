import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ valid: false }, { status: 400 });
    }

    const secretToken = process.env.WAITLIST_LAUNCH_TOKEN;

    if (!secretToken) {
      return NextResponse.json({ valid: false, error: 'Token not configured' }, { status: 500 });
    }

    const isValid = token === secretToken;

    return NextResponse.json({ valid: isValid });
  } catch (error) {
    return NextResponse.json({ valid: false, error: 'Invalid request' }, { status: 400 });
  }
}
