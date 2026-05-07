import { NextRequest, NextResponse } from 'next/server';

const PROD_DOMAIN = process.env.NEXT_PUBLIC_APP_URL || 'https://www.usecorefinance.com';

const allowedOrigins = [
  'http://localhost:3000',
  'https://localhost:3000',
  PROD_DOMAIN,
  'https://usecorefinance.com',
  'https://www.usecorefinance.com',
].filter(Boolean);

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin');
    const isAllowedOrigin = !origin || allowedOrigins.includes(origin);

    if (request.method === 'OPTIONS') {
      const preflight = new Response(null, { status: 204 });
      if (isAllowedOrigin && origin) {
        preflight.headers.set('Access-Control-Allow-Origin', origin);
        preflight.headers.set('Access-Control-Allow-Credentials', 'true');
      }
      preflight.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      preflight.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
      preflight.headers.set('Access-Control-Max-Age', '86400');
      return preflight;
    }

    const response = NextResponse.next();

    if (isAllowedOrigin && origin) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Access-Control-Allow-Credentials', 'true');
    }
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
